// S3-compatible destination (path-style, SigV4), with a profile per provider.
// Written against the operations Neon documents (https://neon.com/docs/storage/s3-compatibility,
// read 2026-12-24): PutObject, GetObject, HeadObject, ListObjectsV2 — path-style and SigV4 only.
//
// What the profile does NOT assume for Neon:
//   - versioning / lifecycle: "stored but not enforced"  -> versioning:false, lifecycle:false
//   - Object Lock: "enforcement is limited"               -> worm:false
//   - replication: 501, single region per project         -> multi_region:false
//   - conditional PUT (If-None-Match): not documented     -> create_only:'best-effort'
//     (HEAD before PUT, If-None-Match sent anyway; a concurrent writer can still win the race)
//   - DeleteObject: never called; the adapter has no delete.
//
// Credentials come from the environment of the caller and are never logged.
import { createHash, createHmac } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { pipeline } from 'node:stream/promises';
import { BackupFailure, BackupRefusal, sha256File } from '../crypto.mjs';
import { assertSafeKey } from '../contract.mjs';

export const PROFILES = Object.freeze({
  neon: { path_style: true, create_only: 'best-effort', versioning: false, lifecycle: false, worm: false, multi_region: false },
  generic: { path_style: true, create_only: 'best-effort', versioning: false, lifecycle: false, worm: false, multi_region: false },
});

const enc = (s) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());
const hmac = (k, s) => createHmac('sha256', k).update(s).digest();
const hex = (s) => createHash('sha256').update(s).digest('hex');
export const EMPTY_SHA256 = hex('');

/** AWS Signature Version 4 for S3. Pure; tested against the AWS documented example. */
export function signV4({ method, host, path, query = {}, headers = {}, payloadHash, accessKeyId, secretAccessKey, region, service = 's3', amzDate }) {
  const date = amzDate.slice(0, 8);
  const h = { ...Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), String(v).trim()])), host, 'x-amz-content-sha256': payloadHash, 'x-amz-date': amzDate };
  const names = Object.keys(h).sort();
  const canonicalHeaders = names.map((n) => `${n}:${h[n]}\n`).join('');
  const signedHeaders = names.join(';');
  const canonicalQuery = Object.keys(query).sort().map((k) => `${enc(k)}=${enc(query[k])}`).join('&');
  const canonicalUri = path.split('/').map(enc).join('/');
  const canonical = [method, canonicalUri, canonicalQuery, canonicalHeaders, signedHeaders, payloadHash].join('\n');
  const scope = `${date}/${region}/${service}/aws4_request`;
  const toSign = ['AWS4-HMAC-SHA256', amzDate, scope, hex(canonical)].join('\n');
  const kSigning = hmac(hmac(hmac(hmac('AWS4' + secretAccessKey, date), region), service), 'aws4_request');
  const signature = createHmac('sha256', kSigning).update(toSign).digest('hex');
  return { ...h, authorization: `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`, _canonical: canonical, _signature: signature };
}

const RETRYABLE = new Set([429, 500, 502, 503, 504]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function classify(status, body = '') {
  if (status === 403 || status === 401) return 'auth';
  if (status === 404) return 'not_found';
  if (status === 412) return 'already_exists_write_once';
  if (status === 507 || /QuotaExceeded|EntityTooLarge|InsufficientStorage|StorageLimit/i.test(body)) return 'quota';
  if (status === 429 || status === 503 || /SlowDown/i.test(body)) return 'throttled';
  if (status >= 500) return 'server';
  return 'http_' + status;
}

export function createS3Storage({ endpoint, region, bucket, accessKeyId, secretAccessKey, profile = 'generic', id, prefix = '', maxAttempts = 4, baseDelayMs = 200, now = () => new Date() }) {
  const p = PROFILES[profile];
  if (!p) throw new BackupRefusal('unknown_storage_profile', profile);
  for (const [k, v] of Object.entries({ endpoint, region, bucket, accessKeyId, secretAccessKey })) {
    if (!v) throw new BackupRefusal('storage_not_configured', `BACKUP_STORAGE_S3_${k.replace(/[A-Z]/g, (c) => '_' + c).toUpperCase()} is empty`);
  }
  if (bucket === 'uploads' && profile === 'neon') throw new BackupRefusal('bucket_not_approved', "Neon bucket 'uploads' is an application bucket, not a backup destination");
  const ep = new URL(endpoint);
  const request = ep.protocol === 'http:' ? httpRequest : httpsRequest;
  if (prefix && !(prefix.endsWith('/') && assertSafeKey(prefix.slice(0, -1)))) throw new BackupRefusal('invalid_key', 'prefix must be safe segments ending with /');
  const keyPath = (key) => `/${bucket}/${prefix}${assertSafeKey(key)}`;

  function once(method, path, { query = {}, headers = {}, payloadHash = EMPTY_SHA256, bodyFile, sink } = {}) {
    const amzDate = now().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const signed = signV4({ method, host: ep.host, path, query, headers, payloadHash, accessKeyId, secretAccessKey, region, amzDate });
    delete signed._canonical; delete signed._signature;
    const qs = Object.keys(query).sort().map((k) => `${enc(k)}=${enc(query[k])}`).join('&');
    return new Promise((resolve, reject) => {
      const req = request({ method, host: ep.hostname, port: ep.port || undefined, path: path.split('/').map(enc).join('/') + (qs ? '?' + qs : ''), headers: signed, timeout: 60_000 }, (res) => {
        if (sink && res.statusCode === 200) { pipeline(res, sink).then(() => resolve({ status: 200, headers: res.headers, body: '' }), (e) => reject(Object.assign(new Error(e.message), { network: true }))); return; }
        let body = ''; res.setEncoding('utf8'); res.on('data', (d) => { if (body.length < 65536) body += d; });
        res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
        res.on('error', (e) => reject(Object.assign(new Error(e.message), { network: true })));
      });
      req.on('timeout', () => req.destroy(new Error('timeout')));
      req.on('error', (e) => reject(Object.assign(new Error(e.code || e.message), { network: true })));
      if (bodyFile) createReadStream(bodyFile).pipe(req); else req.end();
    });
  }

  async function call(method, path, opts = {}) {
    let last;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const r = await once(method, path, opts);
        if (!RETRYABLE.has(r.status)) return r;
        last = new BackupFailure('storage_' + classify(r.status, r.body), `${method} answered ${r.status} after ${attempt} attempt(s)`);
      } catch (e) {
        last = new BackupFailure('storage_network', `${method}: ${e.message} after ${attempt} attempt(s)`);
      }
      if (attempt < maxAttempts) await sleep(baseDelayMs * 2 ** (attempt - 1));
    }
    throw last;
  }

  const self = {
    id: id ?? `s3:${profile}:${bucket}`,
    capabilities: { create_only: p.create_only, versioning: p.versioning, lifecycle: p.lifecycle, worm: p.worm, multi_region: p.multi_region },
    async head(key) {
      const r = await call('HEAD', keyPath(key));
      if (r.status === 404) return null;
      if (r.status !== 200) throw new BackupFailure('storage_' + classify(r.status), `HEAD answered ${r.status}`);
      return { bytes: Number(r.headers['content-length']), sha256: r.headers['x-amz-meta-sha256'] ?? null, etag: r.headers.etag ?? null };
    },
    async put(key, file) {
      const { sha256, bytes } = await sha256File(file);
      const existing = await self.head(key);
      if (existing) {
        // A retried PUT whose first attempt landed: same content is accepted, anything else is refused.
        if (existing.sha256 === sha256 && existing.bytes === bytes) return { key, bytes, etag: existing.etag, stored_at: new Date().toISOString(), note: 'already present with identical sha256' };
        throw new BackupRefusal('already_exists_write_once', `object ${key} exists and is never replaced`);
      }
      const r = await call('PUT', keyPath(key), { payloadHash: sha256, bodyFile: file, headers: { 'content-length': bytes, 'content-type': 'application/octet-stream', 'if-none-match': '*', 'x-amz-meta-sha256': sha256 } });
      if (r.status === 412) throw new BackupRefusal('already_exists_write_once', `object ${key} exists (412)`);
      if (r.status !== 200) throw new BackupFailure('storage_' + classify(r.status, r.body), `PUT answered ${r.status}`);
      return { key, bytes, etag: r.headers.etag ?? null, stored_at: new Date().toISOString() };
    },
    async get(key, destPath) {
      const r = await call('GET', keyPath(key), { sink: createWriteStream(destPath, { mode: 0o600 }) });
      if (r.status !== 200) throw new BackupFailure('storage_' + classify(r.status, r.body), `GET answered ${r.status}`);
    },
    async list(pfx = '') {
      const out = []; let token;
      do {
        const query = { 'list-type': '2', prefix: prefix + pfx, ...(token ? { 'continuation-token': token } : {}) };
        const r = await call('GET', `/${bucket}`, { query });
        if (r.status !== 200) throw new BackupFailure('storage_' + classify(r.status, r.body), `ListObjectsV2 answered ${r.status}`);
        for (const m of r.body.matchAll(/<Key>([^<]+)<\/Key>/g)) out.push(m[1].replace(/&amp;/g, '&').slice(prefix.length));
        token = /<IsTruncated>true<\/IsTruncated>/.test(r.body) ? (r.body.match(/<NextContinuationToken>([^<]+)</) ?? [])[1] : undefined;
      } while (token);
      return out.sort();
    },
  };
  return self;
}
