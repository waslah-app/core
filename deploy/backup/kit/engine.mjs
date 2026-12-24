// Backup Engine (contract v2). Orchestrates one backup:
//   describe source -> dump (adapter) straight into age (no plaintext on disk)
//   -> sha256 of ciphertext -> put artefact create-only to EVERY destination
//   -> read each copy back and compare sha256 -> manifest with receipts
//   -> manifest encrypted with age (B-5) -> seal over both ciphertexts signed with
//   Ed25519 (B-1, seal.mjs) -> put manifest, then the seal LAST: a backup without a
//   seal is incomplete and the verifier refuses it. Object names are opaque HMACs
//   (contract.mjs objectKeys); the seal holds only names, hashes and sizes.
// Fail-closed: any destination failing fails the run (exit 1) — what already
// landed stays (no delete exists), and the run's report names it.
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
import { MANIFEST_FORMAT, assertLocatorKey, assertProduct, objectKeys, validateManifest } from './contract.mjs';
import { BackupFailure, BackupRefusal, encryptFile, encryptTo, keyId, parseRecipients, sha256File } from './crypto.mjs';
import { makeSeal } from './seal.mjs';

const ID = /^[a-z0-9][a-z0-9-]{0,62}$/;

async function putEverywhere(storages, key, file, expect, work, log) {
  const receipts = [];
  for (const s of storages) {
    const r = await s.put(key, file, { createOnly: true });
    const back = join(work, 'readback');
    await s.get(key, back);
    const again = await sha256File(back);
    rmSync(back, { force: true });
    if (again.sha256 !== expect.sha256 || again.bytes !== expect.bytes) throw new BackupFailure('readback', `destination ${s.id} returned different bytes`);
    receipts.push({ destination: s.id, capabilities: s.capabilities, key: r.key, bytes: r.bytes, etag: r.etag ?? null, stored_at: r.stored_at, readback_sha256_match: true });
    log('stored', { destination: s.id });
  }
  return receipts;
}

export async function runBackup({ product, service, sourceId, db, storages, recipients, signingKey, locatorKey, log = () => {}, now = () => new Date() }) {
  assertProduct(product); // before anything uses it (B-2)
  if (!ID.test(service ?? '')) throw new BackupRefusal('invalid_service', 'service id');
  if (!ID.test(sourceId ?? '')) throw new BackupRefusal('invalid_source_id', 'source id must be a short non-secret id, never a URL');
  if (!Array.isArray(storages) || storages.length === 0) throw new BackupRefusal('no_backup_destination', 'at least one storage destination is required');
  const rcpts = parseRecipients(recipients);
  if (!signingKey || signingKey.asymmetricKeyType !== 'ed25519') throw new BackupRefusal('no_signing_key', 'an Ed25519 signing key is required: an unsigned backup cannot be authenticated');
  assertLocatorKey(locatorKey);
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
    try {
      try { dumped = await db.dump(enc.stdin); } finally { enc.stdin.end(); }
    } catch (e) {
      enc.kill(); await enc.done.catch(() => {}); // the dump's own error is the one reported (B-3)
      throw e;
    }
    await enc.done;
    const ct = await sha256File(artefact);
    if (ct.bytes === 0) throw new BackupFailure('encrypt', 'empty ciphertext');
    const dumpedAt = now();

    const keys = objectKeys({ product, service, backup_id }, locatorKey);
    const receipts = await putEverywhere(storages, keys.artefact, artefact, ct, work, log);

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
    writeFileSync(mf, JSON.stringify(manifest, null, 1), { mode: 0o600 });
    const mfAge = join(work, 'manifest.age');
    await encryptFile(mf, mfAge, rcpts);
    rmSync(mf, { force: true });
    const mct = await sha256File(mfAge);
    await putEverywhere(storages, keys.manifest, mfAge, mct, work, log);
    const seal = makeSeal({ artefact: { name: keys.artefact, ...ct }, manifest: { name: keys.manifest, ...mct } }, signingKey);
    const sf = join(work, 'seal.json');
    writeFileSync(sf, JSON.stringify(seal, null, 1));
    const sct = await sha256File(sf);
    await putEverywhere(storages, keys.seal, sf, sct, work, log);
    log('completed', { backup_id, destinations: storages.length });
    return { manifest, keys, seal };
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}
