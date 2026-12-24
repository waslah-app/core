// Restore Verifier (contract v2). Proves a stored backup is restorable and is
// the data its manifest describes, without the source database:
//   get manifest -> validate -> get artefact -> sha256/bytes == manifest
//   -> age -d | adapter.restore into a NEW target -> inventory, schema hash and
//   migration head on the target == manifest -> one result record (RTO measured).
// The result is written create-only next to the backup when writeResult is set.
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { diffInventory, objectKeys, validateManifest } from './contract.mjs';
import { BackupFailure, BackupRefusal, decryptFrom, sha256File } from './crypto.mjs';

export async function verifyRestore({ storage, product, service, backupId, identityPath, db, target, writeResult = false, now = () => new Date() }) {
  if (!identityPath) throw new BackupRefusal('no_restore_identity', 'RESTORE_AGE_IDENTITY is required');
  const t0 = now();
  const keys = objectKeys({ product, service, backup_id: backupId });
  const work = mkdtempSync(join(tmpdir(), 'wasla-verify-'));
  try {
    const mf = join(work, 'manifest.json');
    await storage.get(keys.manifest, mf);
    const manifest = JSON.parse(readFileSync(mf, 'utf8'));
    const errors = validateManifest(manifest);
    if (errors.length) throw new BackupFailure('manifest', errors.join('; '));
    if (manifest.backup_id !== backupId || manifest.product !== product || manifest.service !== service) throw new BackupFailure('manifest', 'manifest names another backup');
    if (manifest.source.engine !== db.engine) throw new BackupRefusal('engine_mismatch', `manifest engine ${manifest.source.engine}, adapter ${db.engine}`);

    const art = join(work, 'artefact.age');
    await storage.get(keys.artefact, art);
    const got = await sha256File(art);
    const t1 = now();
    if (got.sha256 !== manifest.ciphertext.sha256 || got.bytes !== manifest.ciphertext.bytes) throw new BackupFailure('integrity', 'ciphertext sha256/bytes differ from the manifest');

    const dec = decryptFrom(art, identityPath);
    // If the restore refuses or fails, the decryptor must not be left blocked on a full pipe.
    const restored = db.restore(target, dec.stdout).catch((e) => { dec.kill(); throw e; });
    await Promise.all([dec.done.catch((e) => restored.then(() => { throw e; })), restored]);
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
      timings: { download_seconds: (t1 - t0) / 1000, restore_seconds: (t2 - t1) / 1000, compare_seconds: (t3 - t2) / 1000, rto_measured_seconds: (t3 - t0) / 1000 },
      backup_age_seconds_at_verify: (t3 - Date.parse(manifest.created_at)) / 1000,
      note: 'backup_age is not RPO; RPO is the schedule interval plus backup duration, measured over many runs',
    };
    if (writeResult) {
      const rf = join(work, 'result.json');
      writeFileSync(rf, JSON.stringify(result, null, 1));
      await storage.put(`${keys.manifest.replace(/\.manifest\.json$/, '')}.verify-${t3.toISOString().replace(/[-:.]/g, '')}.json`, rf, { createOnly: true });
    }
    if (result.result !== 'match') throw Object.assign(new BackupFailure('compare', JSON.stringify(differences).slice(0, 800)), { result });
    return result;
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}
