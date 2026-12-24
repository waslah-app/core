// Acceptance tests for review core#193 findings B-1..B-7 (one block per finding).
// Synthetic data only; local fixtures; no Neon and no production source is contacted.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { ageKeys, seedSynthetic, signingKeys, startFakeS3, startPostgres } from './helpers.mjs';
import { createPostgresAdapter, libpqEnv, isLocalHost } from '../adapters/postgres.mjs';
import { createFileSnapshotAdapter } from '../adapters/file-snapshot.mjs';
import { createLocalStorage } from '../storage/local.mjs';
import { createS3Storage } from '../storage/s3.mjs';
import { runBackup } from '../engine.mjs';
import { verifyRestore } from '../verifier.mjs';
import { assertSafeKey, objectKeys } from '../contract.mjs';
import { makeSeal } from '../seal.mjs';

let pg, src, keys, sk, rogue, s3, work;
before(async () => {
  work = mkdtempSync(join(tmpdir(), 'wasla-r193-'));
  pg = startPostgres(); src = seedSynthetic(pg);
  keys = ageKeys(work); sk = signingKeys(work, 'trusted'); rogue = signingKeys(work, 'rogue');
  s3 = await startFakeS3();
});
after(async () => { await s3?.close(); pg?.stop(); rmSync(work, { recursive: true, force: true }); });

const MIG = 'SELECT max(version) FROM schema_migrations';
const reader = () => createPostgresAdapter({ url: src.readerUrl, migrationQuery: MIG });
const local = (name) => createLocalStorage({ root: join(work, name), id: `local:${name}` });
const dbCount = () => Number(pg.psql('postgres', 'SELECT count(*) FROM pg_database'));
let n = 0; const fresh = () => `r193_${process.pid}_${++n}`;
const P = { product: 'market', service: 'wasla-market' };
const backup = (storage, o = {}) => runBackup({ ...P, sourceId: 'synthetic-pg', db: reader(), storages: [storage], recipients: keys.recipient, signingKey: sk.privateKey, ...o });
// An attacker with write access to the destination: replace an object (files are 0444; the directory is not).
const replace = (root, key, data) => { const p = join(work, root, key); unlinkSync(p); writeFileSync(p, data); };
const ageEncrypt = (text) => execFileSync('age', ['-r', keys.recipient], { input: text });
// A nonexistent identity: if the verifier ever reached decryption, the error would be age-decrypt, not the refusal.
const NO_IDENTITY = '/nonexistent/identity';

async function refusedBeforeDecrypt(storage, backupId, why) {
  const before = dbCount();
  await assert.rejects(verifyRestore({ storage, ...P, backupId, identityPath: NO_IDENTITY, trustedSigners: [sk.publicKey], db: reader(), target: { adminUrl: pg.admin, database: fresh() } }),
    (e) => e.reason === 'manifest_unauthenticated' && (!why || why.test(e.message)));
  assert.equal(dbCount(), before, 'no database was created');
}

test('B-1: unsigned, forged, wrong-key and tampered manifests are refused before decryption and before any CREATE DATABASE', async () => {
  const root = 'b1'; const storage = local(root);
  const { manifest, keys: k, seal } = await backup(storage);
  const id = manifest.backup_id;
  // control: the genuine backup verifies
  const ok = await verifyRestore({ storage, ...P, backupId: id, identityPath: keys.identity, trustedSigners: [sk.publicKey], db: reader(), target: { adminUrl: pg.admin, database: fresh() } });
  assert.equal(ok.result, 'match');
  const genuineSeal = readFileSync(join(work, root, k.seal), 'utf8');
  const genuineManifest = readFileSync(join(work, root, k.manifest));

  // 1. manifest forged with the PUBLIC recipient (anyone can encrypt) — sealed hash no longer matches
  const forged = { ...manifest, inventory: manifest.inventory.map((t) => ({ ...t, rows: 0 })) };
  replace(root, k.manifest, ageEncrypt(JSON.stringify(forged)));
  await refusedBeforeDecrypt(storage, id, /encrypted manifest differs/);
  replace(root, k.manifest, genuineManifest);

  // 2. seal re-signed by an untrusted key over the forged objects
  const fm = ageEncrypt(JSON.stringify(forged));
  replace(root, k.manifest, fm);
  const forgedSeal = makeSeal({ kind: 'backup', ...P, backup_id: id, created_at: seal.created_at, objects: { artefact: seal.objects.artefact, manifest: { key: k.manifest, sha256: require256(fm), bytes: fm.length } } }, rogue.privateKey);
  replace(root, k.seal, JSON.stringify(forgedSeal));
  await refusedBeforeDecrypt(storage, id, /not a trusted key/);

  // 3. the same forged seal with the trusted signer id but a signature it did not make
  replace(root, k.seal, JSON.stringify({ ...forgedSeal, signer: seal.signer }));
  await refusedBeforeDecrypt(storage, id, /does not verify/);
  replace(root, k.manifest, genuineManifest);

  // 4. genuine seal with one field tampered (artefact size)
  const t = JSON.parse(genuineSeal); t.objects.artefact.bytes += 1;
  replace(root, k.seal, JSON.stringify(t));
  await refusedBeforeDecrypt(storage, id, /does not verify/);

  // 5. no seal at all (unsigned backup / interrupted run)
  unlinkSync(join(work, root, k.seal));
  await refusedBeforeDecrypt(storage, id, /no seal/);

  // 6. a genuine seal of ANOTHER backup copied under this id
  const other = await backup(storage);
  writeFileSync(join(work, root, k.seal), readFileSync(join(work, root, other.keys.seal)));
  await refusedBeforeDecrypt(storage, id, /another backup_id/);

  // 7. no trusted signers configured: refused outright
  await assert.rejects(verifyRestore({ storage, ...P, backupId: other.manifest.backup_id, identityPath: keys.identity, trustedSigners: [], db: reader(), target: { adminUrl: pg.admin, database: fresh() } }), /no_trusted_signers/);
  // 8. engine refuses to produce an unsigned backup
  await assert.rejects(backup(local('b1-unsigned'), { signingKey: undefined }), /no_signing_key/);
  assert.equal(existsSync(join(work, 'b1-unsigned')), false, 'nothing written');
});

function require256(buf) { return execFileSync('sha256sum', { input: buf }).toString().slice(0, 64); }

test('B-2: invalid product refused before any write; unsafe object keys refused on every destination', async () => {
  let puts = 0;
  const spy = { id: 'spy', capabilities: {}, async put() { puts++; return {}; }, async get() {} };
  for (const product of ['Market', '../core', 'core/x', '', 'unknown']) {
    await assert.rejects(runBackup({ product, service: 'wasla-x', sourceId: 'synthetic-pg', db: reader(), storages: [spy], recipients: keys.recipient, signingKey: sk.privateKey }), /invalid_product/);
    await assert.rejects(verifyRestore({ storage: spy, product, service: 'wasla-x', backupId: 'x-1', identityPath: keys.identity, trustedSigners: [sk.publicKey], db: reader(), target: {} }), /invalid_product/);
  }
  assert.equal(puts, 0, 'no put before the product check');
  const bad = ['../x', 'a/../b', 'a/./b', 'a//b', '/abs', 'a/', '', 'A/b', 'a b', 'a/%2e%2e', 'a\\b'];
  for (const key of bad) assert.throws(() => assertSafeKey(key), /invalid_key/, key);
  assert.equal(assertSafeKey('market/wasla-market/wasla-market-20261224t000000z-abcdef.dump.age'), 'market/wasla-market/wasla-market-20261224t000000z-abcdef.dump.age');
  const f = join(work, 'payload'); writeFileSync(f, 'x');
  const l = local('b2');
  for (const key of bad) await assert.rejects(l.put(key, f), /invalid_key/);
  const s = createS3Storage({ endpoint: s3.endpoint, region: s3.region, bucket: 'wasla-backups-test', accessKeyId: s3.accessKeyId, secretAccessKey: s3.secretAccessKey, profile: 'neon', baseDelayMs: 5 });
  const callsBefore = s3.calls.length;
  for (const key of bad) { await assert.rejects(s.put(key, f), /invalid_key/); await assert.rejects(s.get(key, join(work, 'out')), /invalid_key/); }
  assert.equal(s3.calls.length, callsBefore, 'no request reaches the provider');
  assert.throws(() => createS3Storage({ endpoint: s3.endpoint, region: s3.region, bucket: 'b', accessKeyId: 'a', secretAccessKey: 'b', prefix: '../' }), /invalid_key/);
  assert.throws(() => objectKeys({ product: 'market', service: 'wasla-market', backup_id: '../x' }), /invalid_key/);
});

test('B-5: no plaintext metadata (table names, row counts, versions) in the destination', async () => {
  const root = 'b5'; await backup(local(root));
  const files = []; const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) walk(p); else files.push(p); } };
  walk(join(work, root));
  assert.equal(files.length, 3, 'artefact, encrypted manifest, seal');
  for (const p of files) {
    const b = readFileSync(p);
    if (p.endsWith('.seal.json')) {
      const seal = JSON.parse(b);
      assert.deepEqual(Object.keys(seal).sort(), ['backup_id', 'created_at', 'format', 'kind', 'objects', 'product', 'service', 'signature', 'signer']);
    } else {
      assert.equal(b.subarray(0, 21).toString(), 'age-encryption.org/v1', p);
    }
    for (const word of ['customer', 'orders', 'schema_migrations', 'shop', 'empty_table', '0003_reviews', 'inventory', '10000', 'PostgreSQL']) assert.ok(!b.includes(word), `${word} visible in ${p}`);
  }
});

test('B-3: a dump that fails mid-stream reports its own error and leaves no unhandled rejection', async () => {
  const unhandled = []; const h = (e) => unhandled.push(e); process.on('unhandledRejection', h);
  try {
    const failing = { engine: 'postgresql', async describe() { return { engine: 'postgresql', version: '18', dump_format: 'custom' }; },
      async dump(sink) { await new Promise((r) => sink.write(Buffer.alloc(65536, 1), r)); throw new Error('injected dump failure'); } };
    const root = 'b3';
    await assert.rejects(runBackup({ ...P, sourceId: 'synthetic-pg', db: failing, storages: [local(root)], recipients: keys.recipient, signingKey: sk.privateKey }), /injected dump failure/);
    await new Promise((r) => setTimeout(r, 200));
    assert.deepEqual(unhandled, []);
    assert.equal(existsSync(join(work, root)), false, 'nothing reached the destination');
  } finally { process.off('unhandledRejection', h); }
});

function archive(entries) { return Buffer.concat(entries.flatMap(([name, data, bytes]) => [Buffer.from(JSON.stringify({ name, bytes: bytes ?? Buffer.byteLength(data) }) + '\n'), Buffer.from(data)])); }

test('B-4: file-snapshot restore refuses unsafe and duplicate names and truncation before writing anything; success is atomic', async () => {
  const a = createFileSnapshotAdapter({ files: ['/dev/null'] });
  const parent = mkdtempSync(join(work, 'b4-'));
  const cases = [
    [[['..', 'x']], /unsafe_file_name/], [[['.', 'x']], /unsafe_file_name/], [[['/etc/x', 'x']], /unsafe_file_name/],
    [[['../up', 'x']], /unsafe_file_name/], [[['sub/f', 'x']], /unsafe_file_name/],
    [[['ok.json', '1'], ['ok.json', '2']], /duplicate_file_name/],
    [[['first.json', '1'], ['second.json', 'abc', 10]], /truncated/],
  ];
  for (const [entries, re] of cases) {
    const dir = join(parent, `t${++n}`);
    await assert.rejects(a.restore({ directory: dir }, Readable.from([archive(entries)])), re);
    assert.equal(existsSync(dir), false, 'target untouched');
    assert.ok(!existsSync(join(parent, 'up')) && !existsSync(join(parent, 'first.json')), 'nothing written outside or partially');
  }
  const dir = join(parent, 'good');
  await a.restore({ directory: dir }, Readable.from([archive([['a.json', '{"x":1}'], ['b.log', 'line\n']])]));
  assert.deepEqual(readdirSync(dir).sort(), ['a.json', 'b.log']);
  assert.deepEqual(readdirSync(parent).filter((x) => x.startsWith('.restore-stage-')), [], 'no staging left');
});

test('B-6: non-local PostgreSQL without certificate verification is refused', () => {
  for (const q of ['', '?sslmode=disable', '?sslmode=prefer', '?sslmode=require'])
    assert.throws(() => libpqEnv(`postgresql://u:p@db.example.internal:5432/x${q}`), /insecure_transport/, q);
  assert.equal(libpqEnv('postgresql://u:p@db.example.internal/x?sslmode=verify-full').PGSSLMODE, 'verify-full');
  assert.equal(libpqEnv('postgresql://u:p@db.example.internal/x?sslmode=verify-ca').PGSSLMODE, 'verify-ca');
  for (const h of ['localhost', '127.0.0.1', '127.0.0.2', '::1', '[::1]', '/var/run/postgresql', '']) assert.ok(isLocalHost(h), h);
  for (const h of ['10.0.0.1', '127.example.com', 'localhost.evil', '128.0.0.1', '::ffff:10.0.0.1']) assert.ok(!isLocalHost(h), h);
  assert.throws(() => createPostgresAdapter({ url: 'postgresql://u:p@db.example.internal/x?sslmode=require' }).describe(), /insecure_transport/);
});

test('B-7: a failed restore names the target it left behind; nothing is deleted automatically', async () => {
  const storage = local('b7');
  const { manifest } = await backup(storage);
  const real = reader();
  const breaking = { ...real, async restore(t, s) { await real.restore(t, s); throw new Error('injected post-restore failure'); } };
  const database = fresh();
  await assert.rejects(verifyRestore({ storage, ...P, backupId: manifest.backup_id, identityPath: keys.identity, trustedSigners: [sk.publicKey], db: breaking, target: { adminUrl: pg.admin, database } }),
    (e) => e.target_left === database && e.message.includes(database));
  assert.equal(pg.psql('postgres', `SELECT count(*) FROM pg_database WHERE datname = '${database}'`), '1', 'left for inspection, not dropped');
});
