// node --test deploy/backup/kit/test/
import { test, before, after } from 'node:test';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, rmSync, readdirSync, statSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { ageKeys, locatorKey, seedSynthetic, signingKeys, startFakeS3, startPostgres } from './helpers.mjs';
import { createPostgresAdapter } from '../adapters/postgres.mjs';
import { createFileSnapshotAdapter } from '../adapters/file-snapshot.mjs';
import { createLocalStorage } from '../storage/local.mjs';
import { createS3Storage, signV4, EMPTY_SHA256 } from '../storage/s3.mjs';
import { runBackup } from '../engine.mjs';
import { verifyRestore } from '../verifier.mjs';
import { findSecretish, objectKeys, validateManifest } from '../contract.mjs';

let pg, src, keys, sk, loc, s3, work;
before(async () => {
  work = mkdtempSync(join(tmpdir(), 'wasla-kit-'));
  pg = startPostgres();
  src = seedSynthetic(pg);
  keys = ageKeys(work);
  sk = signingKeys(work);
  loc = locatorKey(work);
  s3 = await startFakeS3();
});
after(async () => { await s3?.close(); pg?.stop(); rmSync(work, { recursive: true, force: true }); });

const MIG = 'SELECT max(version) FROM schema_migrations';
const s3Store = (o = {}) => createS3Storage({ endpoint: s3.endpoint, region: s3.region, bucket: 'wasla-backups-test', accessKeyId: s3.accessKeyId, secretAccessKey: s3.secretAccessKey, profile: 'neon', baseDelayMs: 5, ...o });
const local = (name) => createLocalStorage({ root: join(work, name), id: `local:${name}` });
const reader = () => createPostgresAdapter({ url: src.readerUrl, migrationQuery: MIG });
let n = 0; const fresh = () => `restored_${process.pid}_${++n}`;

test('SigV4 matches the AWS documented S3 GET example', () => {
  const h = signV4({ method: 'GET', host: 'examplebucket.s3.amazonaws.com', path: '/test.txt', headers: { range: 'bytes=0-9' }, payloadHash: EMPTY_SHA256, accessKeyId: 'AKIAIOSFODNN7EXAMPLE', secretAccessKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY', region: 'us-east-1', amzDate: '20130524T000000Z' });
  assert.equal(h._signature, 'f0e8bdb87c964420e857bd35b5d6ed310bd44f0170aba48dd91039c6036bdb41');
});

test('PostgreSQL: backup to local + Neon-profile S3, restore from each into a NEW database, data identical', async () => {
  const storages = [local('site-a'), s3Store()];
  const { manifest } = await runBackup({ product: 'market', service: 'wasla-market', sourceId: 'synthetic-pg', db: reader(), storages, recipients: keys.recipient, signingKey: sk.privateKey, locatorKey: loc.key });
  assert.deepEqual(validateManifest(manifest), []);
  assert.equal(manifest.snapshot_consistent, true);
  assert.equal(manifest.source.migration_head, '0003_reviews');
  assert.equal(manifest.storage_receipts.length, 2);
  assert.ok(manifest.storage_receipts.every((r) => r.readback_sha256_match));
  const byName = Object.fromEntries(manifest.inventory.map((t) => [`${t.schema}.${t.name}`, t.rows]));
  assert.deepEqual(byName, { 'public.empty_table': 0, 'public.schema_migrations': 3, 'shop.customer': 2000, 'shop.orders': 10000 });
  assert.equal(manifest.storage_receipts[1].capabilities.worm, false);
  assert.equal(manifest.storage_receipts[1].capabilities.create_only, 'best-effort');
  // ciphertext, not a custom-format dump
  const k = objectKeys(manifest, loc.key);
  const head = readFileSync(join(work, 'site-a', k.artefact)).subarray(0, 21).toString();
  assert.equal(head, 'age-encryption.org/v1');
  for (const storage of storages) {
    const db = fresh();
    const r = await verifyRestore({ storage, product: 'market', service: 'wasla-market', backupId: manifest.backup_id, identityPath: keys.identity, trustedSigners: [sk.publicKey], locatorKey: loc.key, db: reader(), target: { adminUrl: pg.admin, database: db } });
    assert.equal(r.result, 'match', JSON.stringify(r.differences));
    assert.equal(r.rows, 12003);
    // independent check outside the kit: spot values in the restored database
    assert.equal(pg.psql(db, "SELECT note FROM shop.customer WHERE id = 1"), 'ملاحظة اصطناعية 1 — ✓');
    assert.equal(pg.psql(db, "SELECT count(*) FROM shop.customer WHERE note IS NULL"), '285');
    assert.equal(pg.psql(db, "SELECT encode(blob, 'hex') FROM shop.orders WHERE id = 42"), pg.psql(src.db, "SELECT encode(blob, 'hex') FROM shop.orders WHERE id = 42"));
    assert.equal(pg.psql(db, "SELECT sum(amount_halalas) FROM shop.orders"), pg.psql(src.db, "SELECT sum(amount_halalas) FROM shop.orders"));
  }
  // the manifest carries no secret and no connection string, and is stored encrypted
  assert.deepEqual(findSecretish(JSON.stringify(manifest)), []);
  const stored = readFileSync(join(work, 'site-a', k.manifest));
  assert.equal(stored.subarray(0, 21).toString(), 'age-encryption.org/v1');
  assert.ok(!stored.includes('fixture-reader') && !stored.includes('127.0.0.1'));
  assert.ok(!s3.calls.some((c) => c.method === 'DELETE'), 'the kit never deletes');
});

test('data written after the snapshot is not in the backup, and the restore proves it', async () => {
  const { manifest } = await runBackup({ product: 'core', service: 'wasla-core', sourceId: 'synthetic-pg', db: reader(), storages: [local('site-b')], recipients: keys.recipient, signingKey: sk.privateKey, locatorKey: loc.key });
  pg.psql(src.db, "INSERT INTO shop.customer (id, handle) VALUES (999999, 'after-backup')");
  const db = fresh();
  const r = await verifyRestore({ storage: local('site-b'), product: 'core', service: 'wasla-core', backupId: manifest.backup_id, identityPath: keys.identity, trustedSigners: [sk.publicKey], locatorKey: loc.key, db: reader(), target: { adminUrl: pg.admin, database: db } });
  assert.equal(r.result, 'match');
  assert.equal(pg.psql(db, 'SELECT count(*) FROM shop.customer WHERE id = 999999'), '0');
  pg.psql(src.db, 'DELETE FROM shop.customer WHERE id = 999999');
});

test('refusals: no recipient, malformed recipient, no destination, writer role, URL as source id', async () => {
  const base = { product: 'trust', service: 'wasla-trust', sourceId: 'synthetic-pg', db: reader(), storages: [local('site-r')], recipients: keys.recipient, signingKey: sk.privateKey, locatorKey: loc.key };
  await assert.rejects(runBackup({ ...base, recipients: '' }), /no_age_recipient/);
  await assert.rejects(runBackup({ ...base, recipients: 'age1notakey' }), /malformed_age_recipient/);
  await assert.rejects(runBackup({ ...base, storages: [] }), /no_backup_destination/);
  await assert.rejects(runBackup({ ...base, sourceId: 'postgresql://x' }), /invalid_source_id/);
  await assert.rejects(runBackup({ ...base, db: createPostgresAdapter({ url: src.writerUrl }) }), /source_role_can_write/);
  assert.equal(existsSync(join(work, 'site-r')) ? readdirSync(join(work, 'site-r')).length : 0, 0, 'a refusal writes nothing');
  assert.throws(() => s3Store({ bucket: 'uploads' }), /bucket_not_approved/);
});

test('the backup role really cannot write', () => {
  assert.throws(() => execFileSync('psql', ['-X', '-c', "INSERT INTO shop.customer (id, handle) VALUES (5000001, 'x')"], { env: { ...process.env, PGHOST: '127.0.0.1', PGPORT: String(pg.port), PGUSER: 'backup_reader', PGPASSWORD: 'fixture-reader', PGDATABASE: src.db }, stdio: 'pipe' }), /permission denied/);
});

test('wrong restore key, corrupted artefact, existing target: each fails closed', async () => {
  const storage = local('site-c');
  const { manifest } = await runBackup({ product: 'move-pro', service: 'wasla-move-pro', sourceId: 'synthetic-pg', db: reader(), storages: [storage], recipients: keys.recipient, signingKey: sk.privateKey, locatorKey: loc.key });
  const other = ageKeys(mkdtempSync(join(work, 'other-')));
  const args = { storage, product: 'move-pro', service: 'wasla-move-pro', backupId: manifest.backup_id, db: reader() };
  await assert.rejects(verifyRestore({ ...args, identityPath: other.identity, trustedSigners: [sk.publicKey], locatorKey: loc.key, target: { adminUrl: pg.admin, database: fresh() } }), /age-decrypt|pg_restore/);
  await assert.rejects(verifyRestore({ ...args, identityPath: keys.identity, trustedSigners: [sk.publicKey], locatorKey: loc.key, target: { adminUrl: pg.admin, database: src.db } }), /target_exists/);
  // corrupt the stored ciphertext (simulated bit rot; files are 0444, so chmod first)
  const p = join(work, 'site-c', objectKeys(manifest, loc.key).artefact);
  execFileSync('chmod', ['u+w', p]);
  const buf = readFileSync(p); buf[buf.length - 10] ^= 0xff; writeFileSync(p, buf);
  await assert.rejects(verifyRestore({ ...args, identityPath: keys.identity, trustedSigners: [sk.publicKey], locatorKey: loc.key, target: { adminUrl: pg.admin, database: fresh() } }), /integrity/);
});

test('create-only: a second write to the same key is refused (local atomic, S3 best-effort)', async () => {
  const f = join(work, 'blob'); writeFileSync(f, 'one');
  const g = join(work, 'blob2'); writeFileSync(g, 'two');
  const l = local('site-d');
  await l.put('x/y.bin', f);
  await assert.rejects(l.put('x/y.bin', g), /already_exists_write_once/);
  assert.equal(readFileSync(join(work, 'site-d', 'x/y.bin'), 'utf8'), 'one');
  assert.equal(statSync(join(work, 'site-d', 'x/y.bin')).mode & 0o777, 0o444);
  const s = s3Store();
  await s.put('x/y.bin', f);
  await assert.rejects(s.put('x/y.bin', g), /already_exists_write_once/);
  assert.ok(s3.calls.some((c) => c.method === 'PUT' && c.ifNoneMatch === '*'), 'If-None-Match is sent even though the provider may ignore it');
  // identical content after a lost response is accepted (idempotent retry)
  await s.put('x/y.bin', f);
});

test('S3 faults: throttling is retried, then fails; network drop; quota; auth; corrupted read-back', async () => {
  const f = join(work, 'blob3'); writeFileSync(f, 'payload');
  s3.faults.throttleNext = 2;
  await s3Store().put('t/ok-after-throttle', f);
  s3.faults.throttleNext = 10;
  await assert.rejects(s3Store({ maxAttempts: 3 }).put('t/throttled', f), /storage_throttled/);
  s3.faults.throttleNext = 0;
  s3.faults.dropNext = 10;
  await assert.rejects(s3Store({ maxAttempts: 2 }).put('t/drop', f), /storage_network/);
  s3.faults.dropNext = 0;
  s3.faults.quotaBytes = 1;
  await assert.rejects(s3Store().put('t/quota', f), /storage_quota/);
  s3.faults.quotaBytes = Infinity;
  s3.faults.failAuth = true;
  await assert.rejects(s3Store().put('t/auth', f), /storage_auth/);
  s3.faults.failAuth = false;
  await assert.rejects(s3Store({ secretAccessKey: 'wrong' }).put('t/badsig', f), /storage_auth/);
  s3.faults.corruptGet = true;
  await assert.rejects(runBackup({ product: 'market', service: 'wasla-market', sourceId: 'synthetic-pg', db: reader(), storages: [s3Store()], recipients: keys.recipient, signingKey: sk.privateKey, locatorKey: loc.key }), /readback/);
  s3.faults.corruptGet = false;
});

test('engine-neutral: Tools-style file snapshot backs up and restores through the same engine and verifier', async () => {
  const dir = mkdtempSync(join(work, 'tools-state-'));
  writeFileSync(join(dir, 'plane.json'), JSON.stringify({ version: 1, records: [{ id: 'synthetic-tool' }] }));
  writeFileSync(join(dir, 'audit.log'), '{"seq":1,"head":"abc"}\n{"seq":2,"head":"def"}\n');
  const db = createFileSnapshotAdapter({ files: [join(dir, 'plane.json'), join(dir, 'audit.log')] });
  const storage = local('site-t');
  const { manifest } = await runBackup({ product: 'tools', service: 'wasla-tools', sourceId: 'synthetic-state', db, storages: [storage], recipients: keys.recipient, signingKey: sk.privateKey, locatorKey: loc.key });
  assert.equal(manifest.source.engine, 'file-snapshot');
  assert.equal(manifest.snapshot_consistent, false, 'a file copy is not claimed to be a consistent snapshot');
  const target = join(work, 'tools-restored');
  const r = await verifyRestore({ storage, product: 'tools', service: 'wasla-tools', backupId: manifest.backup_id, identityPath: keys.identity, trustedSigners: [sk.publicKey], locatorKey: loc.key, db, target: { directory: target } });
  assert.equal(r.result, 'match');
  assert.equal(readFileSync(join(target, 'audit.log'), 'utf8'), readFileSync(join(dir, 'audit.log'), 'utf8'));
});

test('verification record is create-only next to the backup', async () => {
  const storage = local('site-v');
  const { manifest } = await runBackup({ product: 'trust', service: 'wasla-trust', sourceId: 'synthetic-pg', db: reader(), storages: [storage], recipients: keys.recipient, signingKey: sk.privateKey, locatorKey: loc.key });
  const before = new Set(await storage.list(''));
  const r = await verifyRestore({ storage, product: 'trust', service: 'wasla-trust', backupId: manifest.backup_id, identityPath: keys.identity, trustedSigners: [sk.publicKey], locatorKey: loc.key, db: reader(), target: { adminUrl: pg.admin, database: fresh() }, writeResult: true, recordSigningKey: sk.privateKey, recordRecipients: keys.recipient });
  const added = (await storage.list('')).filter((k) => !before.has(k));
  const rk = objectKeys(manifest, loc.key).record(r.record_nonce);
  assert.deepEqual(added.sort(), [rk.record, rk.seal].sort(), 'encrypted record + its seal, under opaque names');
  assert.equal(readFileSync(join(work, 'site-v', rk.record)).subarray(0, 21).toString(), 'age-encryption.org/v1');
  // no record when it cannot be signed
  await assert.rejects(verifyRestore({ storage, product: 'trust', service: 'wasla-trust', backupId: manifest.backup_id, identityPath: keys.identity, trustedSigners: [sk.publicKey], locatorKey: loc.key, db: reader(), target: { adminUrl: pg.admin, database: fresh() }, writeResult: true, recordRecipients: keys.recipient }), /no_signing_key/);
});

test('CLI: backup then verify by environment only; output carries no connection string', () => {
  const env = { ...process.env, BACKUP_PRODUCT: 'trust', BACKUP_SERVICE: 'wasla-trust', BACKUP_SOURCE_ID: 'synthetic-pg', BACKUP_SOURCE_DATABASE_URL: src.readerUrl, BACKUP_MIGRATION_QUERY: MIG, BACKUP_AGE_RECIPIENTS: keys.recipient, BACKUP_STORAGE_DESTINATIONS: 'local', BACKUP_STORAGE_LOCAL_ROOT: join(work, 'cli-store'), BACKUP_SIGNING_KEY: sk.priv, BACKUP_LOCATOR_KEY: loc.path, RESTORE_TRUSTED_SIGNERS: sk.pub, RESTORE_AGE_IDENTITY: keys.identity, RESTORE_ADMIN_DATABASE_URL: pg.admin, RESTORE_TARGET_DATABASE: fresh(), RESTORE_FROM: 'local' };
  const cli = fileURLToPath(new URL('../cli.mjs', import.meta.url));
  const b = spawnSync(process.execPath, [cli, 'backup'], { env, encoding: 'utf8' });
  assert.equal(b.status, 0, b.stderr);
  const { backup_id } = JSON.parse(b.stdout);
  const v = spawnSync(process.execPath, [cli, 'verify', backup_id], { env, encoding: 'utf8' });
  assert.equal(v.status, 0, v.stderr);
  assert.equal(JSON.parse(v.stdout).result, 'match');
  const all = b.stdout + b.stderr + v.stdout + v.stderr;
  assert.ok(!all.includes('fixture-reader') && !all.includes('127.0.0.1'), 'no credential or host in CLI output');
  const refused = spawnSync(process.execPath, [cli, 'backup'], { env: { ...env, BACKUP_AGE_RECIPIENTS: '' }, encoding: 'utf8' });
  assert.equal(refused.status, 2, 'a refusal exits 2');
  const unsigned = spawnSync(process.execPath, [cli, 'backup'], { env: { ...env, BACKUP_SIGNING_KEY: '' }, encoding: 'utf8' });
  assert.equal(unsigned.status, 2, 'no signing key: refused');
  assert.match(unsigned.stderr, /no_signing_key/);
  const untrusted = spawnSync(process.execPath, [cli, 'verify', backup_id], { env: { ...env, RESTORE_TRUSTED_SIGNERS: '', RESTORE_TARGET_DATABASE: fresh() }, encoding: 'utf8' });
  assert.equal(untrusted.status, 2, 'no trusted signers: refused');
});
