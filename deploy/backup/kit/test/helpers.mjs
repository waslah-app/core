// Test fixtures: a throwaway PostgreSQL cluster, synthetic data, age keys, and a
// fake S3 endpoint that implements ONLY the operations Neon documents and
// verifies SigV4. The fake is a simulation of the documented API, not evidence
// about Neon itself: no Neon request is made by any test.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash, createHmac, generateKeyPairSync, randomBytes } from 'node:crypto';
import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { signV4 } from '../storage/s3.mjs';

export function pgBin() {
  const cands = [process.env.PG_BINDIR, '/usr/lib/postgresql'].filter(Boolean);
  if (process.env.PG_BINDIR && existsSync(join(process.env.PG_BINDIR, 'initdb'))) return process.env.PG_BINDIR;
  const majors = existsSync('/usr/lib/postgresql') ? readdirSync('/usr/lib/postgresql').sort((a, b) => b - a) : [];
  for (const m of majors) { const d = `/usr/lib/postgresql/${m}/bin`; if (existsSync(join(d, 'initdb'))) return d; }
  throw new Error('no PostgreSQL server binaries (set PG_BINDIR)' + cands);
}

export function startPostgres() {
  const bin = pgBin();
  const dir = mkdtempSync(join(tmpdir(), 'wasla-pg-'));
  const port = 20000 + Math.floor(Math.random() * 20000);
  const pw = join(dir, 'pw'); writeFileSync(pw, 'fixture-admin');
  execFileSync(join(bin, 'initdb'), ['-D', join(dir, 'data'), '-U', 'admin', '--pwfile', pw, '-A', 'scram-sha-256', '--no-sync', '-E', 'UTF8', '--locale=C'], { stdio: 'ignore' });
  execFileSync(join(bin, 'pg_ctl'), ['-D', join(dir, 'data'), '-o', `-p ${port} -k ${dir} -c listen_addresses=127.0.0.1 -c fsync=off`, '-l', join(dir, 'log'), '-w', 'start'], { stdio: 'ignore' });
  process.env.PATH = `${bin}:${process.env.PATH}`;
  const url = (user, pass, db) => `postgresql://${user}:${pass}@127.0.0.1:${port}/${db}`;
  const admin = url('admin', 'fixture-admin', 'postgres');
  const psql = (db, sql) => execFileSync('psql', ['-X', '-qAt', '-v', 'ON_ERROR_STOP=1', '-c', sql], { env: { ...process.env, PGHOST: '127.0.0.1', PGPORT: String(port), PGUSER: 'admin', PGPASSWORD: 'fixture-admin', PGDATABASE: db } }).toString().trim();
  return { port, url, admin, psql, stop() { spawnSync(join(bin, 'pg_ctl'), ['-D', join(dir, 'data'), '-m', 'immediate', 'stop'], { stdio: 'ignore' }); rmSync(dir, { recursive: true, force: true }); } };
}

/** Synthetic data only: generated rows, no real person, no real order. */
export function seedSynthetic(pg, db = 'synthetic_src') {
  pg.psql('postgres', `CREATE DATABASE ${db}`);
  pg.psql(db, `
    CREATE SCHEMA shop;
    CREATE TABLE schema_migrations (version text PRIMARY KEY);
    INSERT INTO schema_migrations VALUES ('0001_init'), ('0002_orders'), ('0003_reviews');
    CREATE TABLE shop.customer (id bigint PRIMARY KEY, handle text NOT NULL UNIQUE, note text, created timestamptz NOT NULL DEFAULT '2026-01-01T00:00:00Z');
    CREATE TABLE shop.orders (id bigint PRIMARY KEY, customer_id bigint NOT NULL REFERENCES shop.customer(id), amount_halalas bigint NOT NULL CHECK (amount_halalas >= 0), meta jsonb, blob bytea);
    CREATE INDEX orders_customer ON shop.orders(customer_id);
    CREATE TABLE public.empty_table (id int);
    INSERT INTO shop.customer (id, handle, note) SELECT g, 'synthetic-' || g, CASE WHEN g % 7 = 0 THEN NULL ELSE 'ملاحظة اصطناعية ' || g || ' — ✓' END FROM generate_series(1, 2000) g;
    INSERT INTO shop.orders SELECT g, 1 + (g % 2000), (g * 37) % 100000, jsonb_build_object('n', g, 'tags', jsonb_build_array('a', 'b')), decode(md5(g::text), 'hex') FROM generate_series(1, 10000) g;
    CREATE ROLE backup_reader LOGIN PASSWORD 'fixture-reader' BYPASSRLS;
    GRANT pg_read_all_data TO backup_reader;
  `);
  return { db, readerUrl: pg.url('backup_reader', 'fixture-reader', db), writerUrl: pg.url('admin', 'fixture-admin', db) };
}

export function ageKeys(dir) {
  const id = join(dir, 'restore.key');
  execFileSync('age-keygen', ['-o', id], { stdio: 'ignore' });
  const recipient = execFileSync('age-keygen', ['-y', id]).toString().trim();
  return { identity: id, recipient };
}

/** Locator key (HMAC key for opaque object names), test-only, generated per run. */
export function locatorKey(dir, name = 'locator') {
  const key = randomBytes(32); const path = join(dir, `${name}.key`);
  writeFileSync(path, key, { mode: 0o600 });
  return { key, path };
}

/** Ed25519 signing pair written as PEM files (test-only, generated per run). */
export function signingKeys(dir, name = 'signer') {
  const { privateKey, publicKey } = generateKeyPairSync('ed25519');
  const priv = join(dir, `${name}.key.pem`); const pub = join(dir, `${name}.pub.pem`);
  writeFileSync(priv, privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600 });
  writeFileSync(pub, publicKey.export({ type: 'spki', format: 'pem' }));
  return { privateKey, publicKey, priv, pub };
}

/**
 * Fake S3 (path-style, SigV4-verified). Supports PUT/GET/HEAD object and ListObjectsV2.
 * Like Neon's documentation, it does not promise conditional writes: If-None-Match is
 * IGNORED, so create-only can only be best-effort. Faults: { throttleNext, dropNext,
 * quotaBytes, corruptGet, failAuth }.
 */
export async function startFakeS3({ accessKeyId = 'fixtureKey', secretAccessKey = 'fixtureSecret', region = 'ap-southeast-1' } = {}) {
  const objects = new Map();
  const faults = { throttleNext: 0, dropNext: 0, quotaBytes: Infinity, corruptGet: false, failAuth: false };
  const calls = [];
  const server = createServer((req, res) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const body = Buffer.concat(chunks);
      const u = new URL(req.url, 'http://x');
      calls.push({ method: req.method, path: u.pathname, ifNoneMatch: req.headers['if-none-match'] ?? null });
      if (faults.dropNext > 0) { faults.dropNext--; req.socket.destroy(); return; }
      if (faults.throttleNext > 0) { faults.throttleNext--; res.writeHead(503); res.end('<Error><Code>SlowDown</Code></Error>'); return; }
      // SigV4 verification: recompute with the same signed headers.
      const auth = req.headers.authorization ?? '';
      const m = auth.match(/Credential=([^/]+)\/(\d{8})\/([^/]+)\/s3\/aws4_request, SignedHeaders=([^,]+), Signature=([0-9a-f]{64})/);
      if (!m || m[1] !== accessKeyId || faults.failAuth) { res.writeHead(403); res.end('<Error><Code>SignatureDoesNotMatch</Code></Error>'); return; }
      const signed = Object.fromEntries(m[4].split(';').filter((h) => !['host', 'x-amz-date', 'x-amz-content-sha256'].includes(h)).map((h) => [h, req.headers[h]]));
      const query = Object.fromEntries(u.searchParams);
      const expect = signV4({ method: req.method, host: req.headers.host, path: decodeURIComponent(u.pathname), query, headers: signed, payloadHash: req.headers['x-amz-content-sha256'], accessKeyId, secretAccessKey, region, amzDate: req.headers['x-amz-date'] });
      if (expect._signature !== m[5]) { res.writeHead(403); res.end('<Error><Code>SignatureDoesNotMatch</Code></Error>'); return; }
      if (req.method === 'PUT' && createHash('sha256').update(body).digest('hex') !== req.headers['x-amz-content-sha256']) { res.writeHead(400); res.end('<Error><Code>XAmzContentSHA256Mismatch</Code></Error>'); return; }
      const [, bucket, ...rest] = decodeURIComponent(u.pathname).split('/');
      const key = rest.join('/');
      const id = `${bucket}/${key}`;
      if (req.method === 'GET' && !key && query['list-type'] === '2') {
        const keys = [...objects.keys()].filter((k) => k.startsWith(`${bucket}/${query.prefix ?? ''}`)).map((k) => k.slice(bucket.length + 1)).sort();
        res.writeHead(200, { 'content-type': 'application/xml' });
        res.end(`<ListBucketResult>${keys.map((k) => `<Contents><Key>${k}</Key></Contents>`).join('')}<IsTruncated>false</IsTruncated></ListBucketResult>`);
        return;
      }
      const o = objects.get(id);
      if (req.method === 'HEAD') { if (!o) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-length': o.data.length, etag: o.etag, ...(o.sha ? { 'x-amz-meta-sha256': o.sha } : {}) }); res.end(); return; }
      if (req.method === 'GET') { if (!o) { res.writeHead(404); res.end('<Error><Code>NoSuchKey</Code></Error>'); return; } const d = faults.corruptGet ? Buffer.from(o.data).fill(0x41, 0, 8) : o.data; res.writeHead(200, { 'content-length': d.length }); res.end(d); return; }
      if (req.method === 'PUT') {
        const used = [...objects.values()].reduce((n, x) => n + x.data.length, 0);
        if (used + body.length > faults.quotaBytes) { res.writeHead(507); res.end('<Error><Code>QuotaExceeded</Code></Error>'); return; }
        // If-None-Match deliberately ignored (see header comment).
        const etag = '"' + createHash('md5').update(body).digest('hex') + '"';
        objects.set(id, { data: body, etag, sha: req.headers['x-amz-meta-sha256'] ?? null });
        res.writeHead(200, { etag }); res.end(); return;
      }
      if (req.method === 'DELETE') { res.writeHead(500); res.end('<Error><Code>TestForbidsDelete</Code></Error>'); return; }
      res.writeHead(501); res.end('<Error><Code>NotImplemented</Code></Error>');
    });
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const endpoint = `http://127.0.0.1:${server.address().port}`;
  return { endpoint, region, accessKeyId, secretAccessKey, objects, faults, calls, close: () => new Promise((r) => { server.close(r); server.closeAllConnections(); }) };
}
