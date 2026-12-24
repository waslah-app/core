// Backup Engine (contract v2). Orchestrates one backup:
//   describe source -> dump (adapter) straight into age (no plaintext on disk)
//   -> sha256 of ciphertext -> put artefact create-only to EVERY destination
//   -> read each copy back and compare sha256 -> manifest with receipts -> put manifest.
// Fail-closed: any destination failing fails the run (exit 1) — what already
// landed stays (no delete exists), and the run's report names it.
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
import { MANIFEST_FORMAT, objectKeys, validateManifest } from './contract.mjs';
import { BackupFailure, BackupRefusal, encryptTo, keyId, parseRecipients, sha256File } from './crypto.mjs';

const ID = /^[a-z0-9][a-z0-9-]{0,62}$/;

export async function runBackup({ product, service, sourceId, db, storages, recipients, log = () => {}, now = () => new Date() }) {
  if (!ID.test(service ?? '')) throw new BackupRefusal('invalid_service', 'service id');
  if (!ID.test(sourceId ?? '')) throw new BackupRefusal('invalid_source_id', 'source id must be a short non-secret id, never a URL');
  if (!Array.isArray(storages) || storages.length === 0) throw new BackupRefusal('no_backup_destination', 'at least one storage destination is required');
  const rcpts = parseRecipients(recipients);
  const started = now();
  const stamp = started.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const backup_id = `${service}-${stamp.toLowerCase()}-${randomBytes(3).toString("hex")}`;
  const work = mkdtempSync(join(tmpdir(), 'wasla-backup-'));
  try {
    const src = await db.describe();
    log('described', { engine: src.engine, version: src.version });
    const artefact = join(work, 'artefact.age');
    const enc = encryptTo(artefact, rcpts);
    let dumped;
    try { dumped = await db.dump(enc.stdin); } finally { enc.stdin.end(); }
    await enc.done;
    const ct = await sha256File(artefact);
    if (ct.bytes === 0) throw new BackupFailure('encrypt', 'empty ciphertext');
    const dumpedAt = now();

    const keys = objectKeys({ product, service, backup_id });
    const receipts = [];
    for (const s of storages) {
      const r = await s.put(keys.artefact, artefact, { createOnly: true });
      const back = join(work, 'readback');
      await s.get(keys.artefact, back);
      const again = await sha256File(back);
      rmSync(back, { force: true });
      if (again.sha256 !== ct.sha256 || again.bytes !== ct.bytes) throw new BackupFailure('readback', `destination ${s.id} returned different bytes`);
      receipts.push({ destination: s.id, capabilities: s.capabilities, key: r.key, bytes: r.bytes, etag: r.etag ?? null, stored_at: r.stored_at, readback_sha256_match: true });
      log('stored', { destination: s.id, key: r.key });
    }

    const manifest = {
      format: MANIFEST_FORMAT, backup_id, product, service, source_id: sourceId,
      source: { engine: src.engine, version: src.version, dump_format: src.dump_format, schema_hash: dumped.schema_hash ?? null, migration_head: dumped.migration_head ?? null, ...(dumped.migration_head ? {} : { migration_head_reason: 'no migration query configured for this source' }) },
      created_at: started.toISOString(), snapshot_consistent: dumped.snapshot_consistent === true,
      encryption: { tool: 'age', key_ids: rcpts.map(keyId) },
      ciphertext: { sha256: ct.sha256, bytes: ct.bytes },
      inventory: dumped.inventory,
      storage_receipts: receipts,
      timings: { backup_seconds: (dumpedAt - started) / 1000 },
      restore: { status: 'not_verified', note: 'verification results are separate, create-only records (verifier.mjs)' },
    };
    const errors = validateManifest(manifest);
    if (errors.length) throw new BackupFailure('manifest', errors.join('; '));
    const mf = join(work, 'manifest.json');
    writeFileSync(mf, JSON.stringify(manifest, null, 1));
    for (const s of storages) await s.put(keys.manifest, mf, { createOnly: true });
    log('completed', { backup_id, destinations: storages.length });
    return { manifest, keys };
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}
