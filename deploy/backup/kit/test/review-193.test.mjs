// Acceptance tests for review core#193 findings B-1..B-7 (one block per finding).
// Synthetic data only; local fixtures; no Neon and no production source is contacted.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { ageKeys, locatorKey, seedSynthetic, signingKeys, startFakeS3, startPostgres } from './helpers.mjs';
import { createPostgresAdapter, libpqEnv, isLocalHost } from '../adapters/postgres.mjs';
import { createFileSnapshotAdapter } from '../adapters/file-snapshot.mjs';
import { createLocalStorage } from '../storage/local.mjs';
import { createS3Storage } from '../storage/s3.mjs';
import { runBackup } from '../engine.mjs';
import { verifyRestore } from '../verifier.mjs';
import { PRODUCTS, assertSafeKey, loadLocatorKey, objectKeys } from '../contract.mjs';
import { makeSeal, signerId } from '../seal.mjs';

let pg, src, keys, sk, rogue, loc, s3, work;
before(async () => {
  work = mkdtempSync(join(tmpdir(), 'wasla-r193-'));
  pg = startPostgres(); src = seedSynthetic(pg);
  keys = ageKeys(work); sk = signingKeys(work, 'trusted'); rogue = signingKeys(work, 'rogue'); loc = locatorKey(work);
  s3 = await startFakeS3();
});
after(async () => { await s3?.close(); pg?.stop(); rmSync(work, { recursive: true, force: true }); });

const MIG = 'SELECT max(version) FROM schema_migrations';
const reader = () => createPostgresAdapter({ url: src.readerUrl, migrationQuery: MIG });
const local = (name) => createLocalStorage({ root: join(work, name), id: `local:${name}` });
const dbCount = () => Number(pg.psql('postgres', 'SELECT count(*) FROM pg_database'));
let n = 0; const fresh = () => `r193_${process.pid}_${++n}`;
const P = { product: 'market', service: 'wasla-market' };
const backup = (storage, o = {}) => runBackup({ ...P, sourceId: 'synthetic-pg', db: reader(), storages: [storage], recipients: keys.recipient, signingKey: sk.privateKey, locatorKey: loc.key, ...o });
// An attacker with write access to the destination: replace an object (files are 0444; the directory is not).
const replace = (root, key, data) => { const p = join(work, root, key); unlinkSync(p); writeFileSync(p, data); };
const ageEncrypt = (text) => execFileSync('age', ['-r', keys.recipient], { input: text });
// A nonexistent identity: if the verifier ever reached decryption, the error would be age-decrypt, not the refusal.
const NO_IDENTITY = '/nonexistent/identity';

async function refusedBeforeDecrypt(storage, backupId, why) {
  const before = dbCount();
  await assert.rejects(verifyRestore({ storage, ...P, backupId, identityPath: NO_IDENTITY, trustedSigners: [sk.publicKey], locatorKey: loc.key, db: reader(), target: { adminUrl: pg.admin, database: fresh() } }),
    (e) => (e.reason === 'manifest_unauthenticated' || e.stage === 'integrity') && (!why || why.test(e.message)));
  assert.equal(dbCount(), before, 'no database was created');
}

test('B-1: unsigned, forged, wrong-key and tampered seals are refused before decryption and before any CREATE DATABASE', async () => {
  const root = 'b1'; const storage = local(root);
  const { manifest, keys: k, seal } = await backup(storage);
  const id = manifest.backup_id;
  // control: the genuine backup verifies
  const ok = await verifyRestore({ storage, ...P, backupId: id, identityPath: keys.identity, trustedSigners: [sk.publicKey], locatorKey: loc.key, db: reader(), target: { adminUrl: pg.admin, database: fresh() } });
  assert.equal(ok.result, 'match');
  const genuineSeal = readFileSync(join(work, root, k.seal), 'utf8');
  const genuineManifest = readFileSync(join(work, root, k.manifest));

  // 1. manifest forged with the PUBLIC recipient (anyone can encrypt) — sealed hash no longer matches
  const forged = { ...manifest, inventory: manifest.inventory.map((t) => ({ ...t, rows: 0 })) };
  replace(root, k.manifest, ageEncrypt(JSON.stringify(forged)));
  await refusedBeforeDecrypt(storage, id, /encrypted manifest differs/);

  // 2. a complete forged seal over the forged manifest, signed by an UNTRUSTED key
  const fm = ageEncrypt(JSON.stringify(forged));
  replace(root, k.manifest, fm);
  const forgedSeal = makeSeal({ artefact: seal.objects.artefact, manifest: { name: k.manifest, sha256: require256(fm), bytes: fm.length } }, rogue.privateKey);
  replace(root, k.seal, JSON.stringify(forgedSeal));
  await refusedBeforeDecrypt(storage, id, /does not verify/);
  replace(root, k.manifest, genuineManifest);

  // 3. genuine seal with one field tampered (each field in turn)
  for (const mutate of [(t) => { t.objects.artefact.bytes += 1; }, (t) => { t.objects.manifest.sha256 = 'f'.repeat(64); }, (t) => { t.v = 3; }, (t) => { t.extra = 'x'; }, (t) => { t.objects.artefact.note = 'x'; }, (t) => { t.signature = Buffer.alloc(64).toString('base64'); }]) {
    const t = JSON.parse(genuineSeal); mutate(t);
    replace(root, k.seal, JSON.stringify(t));
    await refusedBeforeDecrypt(storage, id);
  }

  // 4. no seal at all (unsigned backup / interrupted run)
  unlinkSync(join(work, root, k.seal));
  await refusedBeforeDecrypt(storage, id, /no seal/);
  writeFileSync(join(work, root, k.seal), genuineSeal);

  // 5. no trusted signers configured: refused outright; the engine refuses to produce an unsigned backup
  await assert.rejects(verifyRestore({ storage, ...P, backupId: id, identityPath: keys.identity, trustedSigners: [], locatorKey: loc.key, db: reader(), target: { adminUrl: pg.admin, database: fresh() } }), /no_trusted_signers/);
  await assert.rejects(backup(local('b1-unsigned'), { signingKey: undefined }), /no_signing_key/);
  assert.equal(existsSync(join(work, 'b1-unsigned')), false, 'nothing written');
});

test('B-1/B-5: swapped objects, another backup\'s seal, a record seal, a wrong locator key: refused before decryption, no database', async () => {
  const root = 'b1s'; const storage = local(root);
  const a = await backup(storage); const b = await backup(storage);
  const ka = a.keys, kb = b.keys, id = a.manifest.backup_id;
  const keep = Object.fromEntries(['artefact', 'manifest', 'seal'].map((r) => [r, readFileSync(join(work, root, ka[r]))]));
  const restore = () => { for (const r of Object.keys(keep)) replace(root, ka[r], keep[r]); };
  // another backup's genuine seal under this backup's seal name: names differ
  replace(root, ka.seal, readFileSync(join(work, root, kb.seal)));
  await refusedBeforeDecrypt(storage, id, /names other objects/); restore();
  // another backup's genuine artefact in place of this one (same signer, same recipients)
  replace(root, ka.artefact, readFileSync(join(work, root, kb.artefact)));
  await refusedBeforeDecrypt(storage, id, /^integrity: .*refused before decryption/); restore();
  // another backup's genuine encrypted manifest in place of this one
  replace(root, ka.manifest, readFileSync(join(work, root, kb.manifest)));
  await refusedBeforeDecrypt(storage, id, /encrypted manifest differs/); restore();
  // all three objects of backup B copied under A's names: B's seal names B's objects
  for (const r of ['artefact', 'manifest', 'seal']) replace(root, ka[r], readFileSync(join(work, root, kb[r])));
  await refusedBeforeDecrypt(storage, id, /names other objects/); restore();
  // a genuine verification-record seal (signed by a trusted key) placed as the backup seal
  const rv = await verifyRestore({ storage, ...P, backupId: id, identityPath: keys.identity, trustedSigners: [sk.publicKey], locatorKey: loc.key, db: reader(), target: { adminUrl: pg.admin, database: fresh() }, writeResult: true, recordSigningKey: sk.privateKey, recordRecipients: keys.recipient });
  const rk = ka.record(rv.record_nonce);
  replace(root, ka.seal, readFileSync(join(work, root, rk.seal)));
  await refusedBeforeDecrypt(storage, id, /other roles/); restore();
  // the verifier holds a different locator key: it looks for other names and finds no seal
  const before = dbCount();
  await assert.rejects(verifyRestore({ storage, ...P, backupId: id, identityPath: NO_IDENTITY, trustedSigners: [sk.publicKey], locatorKey: locatorKey(work, 'other').key, db: reader(), target: { adminUrl: pg.admin, database: fresh() } }), /no seal/);
  assert.equal(dbCount(), before);
  // a locator key that is missing or short is refused before anything
  await assert.rejects(backup(local('b1-noloc'), { locatorKey: undefined }), /no_locator_key/);
  await assert.rejects(backup(local('b1-noloc'), { locatorKey: Buffer.alloc(16) }), /no_locator_key/);
  assert.equal(existsSync(join(work, 'b1-noloc')), false);
  assert.throws(() => loadLocatorKey(''), /no_locator_key/);
  // control: after restoring the objects, A verifies again
  assert.equal((await verifyRestore({ storage, ...P, backupId: id, identityPath: keys.identity, trustedSigners: [sk.publicKey], locatorKey: loc.key, db: reader(), target: { adminUrl: pg.admin, database: fresh() } })).result, 'match');
});

function require256(buf) { return execFileSync('sha256sum', { input: buf }).toString().slice(0, 64); }

test('B-2: invalid product refused before any write; unsafe object keys refused on every destination', async () => {
  let puts = 0;
  const spy = { id: 'spy', capabilities: {}, async put() { puts++; return {}; }, async get() {} };
  for (const product of ['Market', '../core', 'core/x', '', 'unknown']) {
    await assert.rejects(runBackup({ product, service: 'wasla-x', sourceId: 'synthetic-pg', db: reader(), storages: [spy], recipients: keys.recipient, signingKey: sk.privateKey, locatorKey: loc.key }), /invalid_product/);
    await assert.rejects(verifyRestore({ storage: spy, product, service: 'wasla-x', backupId: 'x-1', identityPath: keys.identity, trustedSigners: [sk.publicKey], locatorKey: loc.key, db: reader(), target: {} }), /invalid_product/);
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
  assert.throws(() => objectKeys({ product: 'market', service: 'wasla-market', backup_id: '../x' }, loc.key), /invalid_key/);
});

test('B-5: the destination reveals no product, service, backup id, time, signer, table, count or version — in names or in content', async () => {
  const root = 'b5'; const storage = local(root);
  const runs = [];
  for (const [product, service] of [['market', 'wasla-market'], ['core', 'wasla-core'], ['trust', 'wasla-trust']]) {
    const r = await runBackup({ product, service, sourceId: 'synthetic-pg', db: reader(), storages: [storage], recipients: keys.recipient, signingKey: sk.privateKey, locatorKey: loc.key });
    runs.push({ product, service, ...r });
  }
  const v = await verifyRestore({ storage, ...P, backupId: runs[0].manifest.backup_id, identityPath: keys.identity, trustedSigners: [sk.publicKey], locatorKey: loc.key, db: reader(), target: { adminUrl: pg.admin, database: fresh() }, writeResult: true, recordSigningKey: sk.privateKey, recordRecipients: keys.recipient });
  // every path, recursively (no directories at all: the layout is flat)
  const entries = readdirSync(join(work, root), { withFileTypes: true });
  assert.ok(entries.every((e) => e.isFile()), 'no directory, so no grouping by product/service');
  const names = entries.map((e) => e.name);
  assert.equal(names.length, 3 * 3 + 2, 'three objects per backup + record and its seal');
  for (const n of names) assert.match(n, /^[0-9a-f]{64}$/, `opaque name: ${n}`);
  const expected = new Set(runs.flatMap((r) => [r.keys.artefact, r.keys.manifest, r.keys.seal]).concat(Object.values(runs[0].keys.record(v.record_nonce))));
  assert.deepEqual(new Set(names), expected, 'exactly the names the locator key predicts');
  const forbidden = [...PRODUCTS, ...runs.flatMap((r) => [r.service, r.manifest.backup_id, r.manifest.created_at.slice(0, 10), r.manifest.created_at.slice(0, 4) + r.manifest.created_at.slice(5, 7)]), 'wasla', 'synthetic-pg', signerId(sk.publicKey), signerId(sk.publicKey).slice(8), 'customer', 'orders', 'schema_migrations', 'shop', 'empty_table', '0003_reviews', 'inventory', 'PostgreSQL', 'postgresql', 'backup', 'manifest', 'verification', 'dump', 'kind', 'created', 'product', 'service'];
  for (const n of names) {
    const b = readFileSync(join(work, root, n));
    const isSeal = b[0] === 0x7b; // '{'
    if (isSeal) {
      const seal = JSON.parse(b);
      assert.deepEqual(Object.keys(seal).sort(), ['objects', 'signature', 'v'], 'seal: exactly v, objects, signature');
      assert.equal(seal.v, 2);
      const roles = Object.keys(seal.objects).sort();
      assert.ok(['artefact,manifest', 'manifest,record'].includes(roles.join()), roles.join());
      for (const o of Object.values(seal.objects)) {
        assert.deepEqual(Object.keys(o).sort(), ['bytes', 'name', 'sha256']);
        assert.match(o.name, /^[0-9a-f]{64}$/); assert.match(o.sha256, /^[0-9a-f]{64}$/);
        assert.ok(names.includes(o.name), 'a seal names only objects that exist under opaque names');
      }
      // the only non-hex, non-number strings in a seal are the fixed role words and the base64 signature
      const words = new Set(JSON.stringify({ ...seal, signature: '' }).match(/[A-Za-z0-9_-]+/g) ?? []);
      for (const w of words) assert.ok(/^[0-9a-f]{64}$/.test(w) || /^[0-9]+$/.test(w) || ['v', 'objects', 'signature', 'artefact', 'manifest', 'record', 'name', 'sha256', 'bytes'].includes(w), `unexpected word in seal: ${w}`);
    } else {
      assert.equal(b.subarray(0, 21).toString(), 'age-encryption.org/v1', 'every non-seal object is age ciphertext');
    }
    const text = b.toString('latin1');
    for (const word of forbidden) {
      if (isSeal && ['manifest'].includes(word)) continue; // fixed role word of the seal schema
      assert.ok(!text.includes(word) && !n.includes(word), `"${word}" visible in ${n}`);
    }
  }
  // two backups of the same product and service share no name pattern either
  assert.notEqual(runs[0].keys.seal.slice(0, 8), runs[1].keys.seal.slice(0, 8));
});

test('B-3: a dump that fails mid-stream reports its own error and leaves no unhandled rejection', async () => {
  const unhandled = []; const h = (e) => unhandled.push(e); process.on('unhandledRejection', h);
  try {
    const failing = { engine: 'postgresql', async describe() { return { engine: 'postgresql', version: '18', dump_format: 'custom' }; },
      async dump(sink) { await new Promise((r) => sink.write(Buffer.alloc(65536, 1), r)); throw new Error('injected dump failure'); } };
    const root = 'b3';
    await assert.rejects(runBackup({ ...P, sourceId: 'synthetic-pg', db: failing, storages: [local(root)], recipients: keys.recipient, signingKey: sk.privateKey, locatorKey: loc.key }), /injected dump failure/);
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
  await assert.rejects(verifyRestore({ storage, ...P, backupId: manifest.backup_id, identityPath: keys.identity, trustedSigners: [sk.publicKey], locatorKey: loc.key, db: breaking, target: { adminUrl: pg.admin, database } }),
    (e) => e.target_left === database && e.message.includes(database));
  assert.equal(pg.psql('postgres', `SELECT count(*) FROM pg_database WHERE datname = '${database}'`), '1', 'left for inspection, not dropped');
});
