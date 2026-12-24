// Restore Verifier (contract v2). Proves a stored backup is authentic, restorable
// and is the data its manifest describes, without the source database. Fixed order
// (review core#193 B-1): nothing is decrypted and no database is created before the
// seal signature verifies against a PINNED trusted key.
//   get seal -> verify Ed25519 signature (trusted keys from config, never storage)
//   -> seal names the requested product/service/backup_id
//   -> get encrypted manifest -> sha256/bytes == seal -> decrypt -> validate
//   -> manifest names the same backup and the same artefact hash as the seal
//   -> get artefact -> sha256/bytes == seal -> age -d | adapter.restore into a NEW target
//   -> inventory, schema hash and migration head on the target == manifest
//   -> one result record (RTO measured).
// The result record is written create-only next to the backup only when writeResult
// is set AND a record signing key and recipients are given: it is encrypted and sealed
// like a backup (kind 'verification'), so it leaks no metadata and cannot be forged.
// A restore that fails leaves its target in place for inspection; its name is in the
// error and in the result (`target_left`) — cleanup is manual (README.md, B-7).
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { assertProduct, diffInventory, objectKeys, validateManifest } from './contract.mjs';
import { BackupFailure, BackupRefusal, decryptFile, decryptFrom, encryptFile, parseRecipients, sha256File } from './crypto.mjs';
import { makeSeal, openSeal } from './seal.mjs';

const targetName = (t) => t?.database ?? t?.directory ?? null;

export async function verifyRestore({ storage, product, service, backupId, identityPath, trustedSigners, db, target, writeResult = false, recordSigningKey = null, recordRecipients = null, now = () => new Date() }) {
  assertProduct(product); // B-2
  if (!identityPath) throw new BackupRefusal('no_restore_identity', 'RESTORE_AGE_IDENTITY is required');
  if (!Array.isArray(trustedSigners) || trustedSigners.length === 0) throw new BackupRefusal('no_trusted_signers', 'RESTORE_TRUSTED_SIGNERS is required: an unauthenticated backup is never restored');
  const rcptsOut = writeResult ? parseRecipients(recordRecipients) : null;
  if (writeResult && (!recordSigningKey || recordSigningKey.asymmetricKeyType !== 'ed25519')) throw new BackupRefusal('no_signing_key', 'a verification record is written only when it can be signed');
  const t0 = now();
  const keys = objectKeys({ product, service, backup_id: backupId });
  const work = mkdtempSync(join(tmpdir(), 'wasla-verify-'));
  try {
    const sf = join(work, 'seal.json');
    try { await storage.get(keys.seal, sf); } catch { throw new BackupRefusal('manifest_unauthenticated', 'no seal: the backup is incomplete or was not produced by the engine'); }
    const seal = openSeal(readFileSync(sf, 'utf8'), trustedSigners, { kind: 'backup', product, service, backup_id: backupId });
    const unauth = (why) => { throw new BackupRefusal('manifest_unauthenticated', why); };
    if (seal.objects.artefact.key !== keys.artefact || seal.objects.manifest.key !== keys.manifest) unauth('seal names other objects');

    const mfAge = join(work, 'manifest.age');
    await storage.get(keys.manifest, mfAge);
    const mh = await sha256File(mfAge);
    if (mh.sha256 !== seal.objects.manifest.sha256 || mh.bytes !== seal.objects.manifest.bytes) unauth('encrypted manifest differs from the sealed hash');
    const mf = join(work, 'manifest.json');
    await decryptFile(mfAge, mf, identityPath);
    const manifest = JSON.parse(readFileSync(mf, 'utf8'));
    rmSync(mf, { force: true });
    const errors = validateManifest(manifest);
    if (errors.length) throw new BackupFailure('manifest', errors.join('; '));
    if (manifest.backup_id !== backupId || manifest.product !== product || manifest.service !== service) unauth('manifest names another backup');
    if (manifest.ciphertext.sha256 !== seal.objects.artefact.sha256 || manifest.ciphertext.bytes !== seal.objects.artefact.bytes) unauth('manifest and seal disagree on the artefact');
    if (manifest.source.engine !== db.engine) throw new BackupRefusal('engine_mismatch', `manifest engine ${manifest.source.engine}, adapter ${db.engine}`);

    const art = join(work, 'artefact.age');
    await storage.get(keys.artefact, art);
    const got = await sha256File(art);
    const t1 = now();
    if (got.sha256 !== seal.objects.artefact.sha256 || got.bytes !== seal.objects.artefact.bytes) throw new BackupFailure('integrity', 'ciphertext sha256/bytes differ from the seal');

    const dec = decryptFrom(art, identityPath);
    // If the restore refuses or fails, the decryptor must not be left blocked on a full pipe.
    const restored = db.restore(target, dec.stdout).catch((e) => { dec.kill(); throw e; });
    try {
      await Promise.all([dec.done.catch((e) => restored.then(() => { throw e; })), restored]);
    } catch (e) {
      if (e?.reason !== 'target_exists') { e.target_left = targetName(target); e.message += ` (restore target left for manual cleanup: ${e.target_left})`; }
      throw e;
    }
    const t2 = now();

    const after = await db.inventory(target);
    const differences = diffInventory(manifest.inventory, after.inventory);
    if (manifest.source.schema_hash && after.schema_hash !== manifest.source.schema_hash) differences.push({ problem: 'schema_hash' });
    if ((manifest.source.migration_head ?? null) !== (after.migration_head ?? null)) differences.push({ problem: 'migration_head', expected: manifest.source.migration_head, actual: after.migration_head });
    const t3 = now();

    const result = {
      format: 'wasla-backup-verification/1', backup_id: backupId, product, service, destination: storage.id,
      verified_at: t3.toISOString(), result: differences.length === 0 ? 'match' : 'mismatch',
      tables: manifest.inventory.length, rows: manifest.inventory.reduce((n, t) => n + Number(t.rows || 0), 0),
      differences,
      target_left: targetName(target),
      timings: { download_seconds: (t1 - t0) / 1000, restore_seconds: (t2 - t1) / 1000, compare_seconds: (t3 - t2) / 1000, rto_measured_seconds: (t3 - t0) / 1000 },
      backup_age_seconds_at_verify: (t3 - Date.parse(manifest.created_at)) / 1000,
      note: 'backup_age is not RPO; RPO is the schedule interval plus backup duration, measured over many runs',
    };
    if (writeResult) {
      const stamp = t3.toISOString().replace(/[-:.]/g, '').toLowerCase();
      const rf = join(work, 'result.json');
      writeFileSync(rf, JSON.stringify(result, null, 1), { mode: 0o600 });
      const ra = join(work, 'result.age');
      await encryptFile(rf, ra, rcptsOut);
      rmSync(rf, { force: true });
      const rh = await sha256File(ra);
      const rkey = `${keys.base}.verify-${stamp}.age`;
      await storage.put(rkey, ra, { createOnly: true });
      const rseal = makeSeal({ kind: 'verification', product, service, backup_id: backupId, created_at: result.verified_at, objects: { artefact: { key: rkey, ...rh }, manifest: { key: keys.manifest, ...seal.objects.manifest } } }, recordSigningKey);
      const rs = join(work, 'result.seal.json');
      writeFileSync(rs, JSON.stringify(rseal, null, 1));
      await storage.put(`${keys.base}.verify-${stamp}.seal.json`, rs, { createOnly: true });
    }
    if (result.result !== 'match') throw Object.assign(new BackupFailure('compare', JSON.stringify(differences).slice(0, 800)), { result });
    return result;
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}
