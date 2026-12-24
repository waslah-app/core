// WASLA backup contract v2 — engine- and storage-neutral (docs/adr/0040).
//
// Four parts, each replaceable without touching the others:
//   Backup Engine     engine.mjs     — orchestration, encryption, manifest, receipts
//   Database Adapter  adapters/*.mjs — snapshot-consistent dump + inventory + restore
//   Storage Adapter   storage/*.mjs  — put (create-only) / get / head / list; NO delete
//   Restore Verifier  verifier.mjs   — fetch, hash, decrypt, restore to a NEW target, compare
//
// The manifest carries no connection string, no key, no PII: only ids, hashes,
// sizes, counts, versions and timestamps. validateManifest() refuses anything else.
// It is stored ENCRYPTED (age) and authenticated by a signed seal (seal.mjs), because
// table names and row counts are business metadata (review core#193 B-1, B-5). Encryption of
// the manifest, the inventory and verification records is mandatory for every product: there
// is no plaintext mode. Object names are opaque (objectKeys below).

import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { BackupRefusal } from './crypto.mjs';

export const MANIFEST_FORMAT = 'wasla-backup-manifest/2';

/** Products that the contract knows. A product name is not a proof that it is wired. */
export const PRODUCTS = Object.freeze(['core', 'market', 'move-pro', 'trust', 'tools']);

/**
 * DatabaseAdapter (duck-typed):
 *   engine: string                                  e.g. 'postgresql', 'file-snapshot'
 *   describe(): Promise<{ engine, version, dump_format, migration_head }>
 *   dump(sinkStream): Promise<{ inventory, snapshot_consistent: boolean }>
 *       writes the plaintext dump into sinkStream (the engine encrypts it on the way);
 *       inventory is computed in the SAME snapshot as the dump.
 *   restore(target, sourceStream): Promise<void>    target must be new/empty, else throws
 *   inventory(target): Promise<inventory>           same algorithm as dump()'s inventory
 *
 * StorageAdapter (duck-typed):
 *   id: string                                      non-secret destination id
 *   capabilities: { create_only: 'atomic'|'best-effort'|'none', versioning: bool,
 *                   lifecycle: bool, worm: bool, multi_region: bool }
 *   put(key, filePath, { createOnly: true }): Promise<{ key, bytes, etag?, stored_at }>
 *   get(key, destPath): Promise<void>
 *   head(key): Promise<{ bytes } | null>
 *   list(prefix): Promise<string[]>
 *   Every key passes assertSafeKey() first.
 *   There is deliberately no delete(): retention is not approved (owner decision).
 */

const SECRETISH = [
  /postgres(ql)?:\/\//i, /mysql:\/\//i, /mongodb(\+srv)?:\/\//i,
  /password/i, /secret/i, /AKIA[0-9A-Z]{16}/, /AGE-SECRET-KEY-/, /BEGIN [A-Z ]*PRIVATE KEY/,
  /@[a-z0-9.-]+:\d+/i,
];

export function findSecretish(text) {
  return SECRETISH.filter((re) => re.test(text)).map(String);
}

const HEX64 = /^[0-9a-f]{64}$/;
const ID = /^[a-z0-9][a-z0-9._-]{0,62}$/;

export function validateManifest(m) {
  const errors = [];
  const need = (cond, msg) => { if (!cond) errors.push(msg); };
  need(m && typeof m === 'object', 'manifest is not an object');
  if (errors.length) return errors;
  need(m.format === MANIFEST_FORMAT, `format must be ${MANIFEST_FORMAT}`);
  need(typeof m.backup_id === 'string' && ID.test(m.backup_id), 'backup_id');
  need(PRODUCTS.includes(m.product), 'product must be one of ' + PRODUCTS.join(','));
  need(typeof m.service === 'string' && ID.test(m.service), 'service');
  need(typeof m.source_id === 'string' && ID.test(m.source_id), 'source_id (non-secret id, not a URL)');
  need(m.source && typeof m.source.engine === 'string', 'source.engine');
  need(m.source && typeof m.source.version === 'string', 'source.version');
  need(m.source && typeof m.source.dump_format === 'string', 'source.dump_format');
  need(m.source && 'migration_head' in m.source, 'source.migration_head (null allowed, with reason)');
  need(m.created_at && !Number.isNaN(Date.parse(m.created_at)), 'created_at');
  need(m.snapshot_consistent === true || m.snapshot_consistent === false, 'snapshot_consistent');
  need(m.encryption && m.encryption.tool === 'age', 'encryption.tool');
  need(m.encryption && Array.isArray(m.encryption.key_ids) && m.encryption.key_ids.length > 0, 'encryption.key_ids');
  need(m.ciphertext && HEX64.test(m.ciphertext.sha256 ?? ''), 'ciphertext.sha256');
  need(m.ciphertext && Number.isInteger(m.ciphertext.bytes) && m.ciphertext.bytes > 0, 'ciphertext.bytes');
  need(Array.isArray(m.inventory), 'inventory');
  need(Array.isArray(m.storage_receipts), 'storage_receipts');
  need(m.timings && typeof m.timings.backup_seconds === 'number', 'timings.backup_seconds');
  const leaked = findSecretish(JSON.stringify(m));
  need(leaked.length === 0, 'manifest contains secret-looking content: ' + leaked.join(' '));
  return errors;
}

/** Refuses a product outside the closed list BEFORE it is used anywhere (review core#193 B-2). */
export function assertProduct(product) {
  if (!PRODUCTS.includes(product)) throw new BackupRefusal('invalid_product', 'product must be one of ' + PRODUCTS.join(','));
}

const SEGMENT = /^[a-z0-9][a-z0-9._-]{0,127}$/;
/**
 * Refuses an object key that could escape its prefix on any destination: every
 * '/'-separated segment must match [a-z0-9][a-z0-9._-]*, and '.', '..' and empty
 * segments are refused. Storage adapters call this on every operation.
 */
export function assertSafeKey(key) {
  const segs = String(key ?? '').split('/');
  if (segs.length < 1 || segs.some((x) => x === '.' || x === '..' || !SEGMENT.test(x))) throw new BackupRefusal('invalid_key', 'unsafe object key');
  return key;
}

/**
 * Opaque key layout (review core#193 B-5 follow-up). Every object of every product sits
 * flat at the destination root (after the adapter's configured prefix) under a name that is
 *   HMAC-SHA256(locator key, ["wasla-backup-locator/1", role, product, service, backup_id, extra])
 * in lowercase hex. Without the locator key the provider cannot tell which product, service
 * or backup an object belongs to, nor which objects belong together; the name is still
 * recomputable by an engine/verifier that holds the key and is asked for a given backup.
 * Roles: artefact, manifest, seal; record + record-seal (with a random nonce) for verification
 * records. The locator key is a separate secret (BACKUP_LOCATOR_KEY), not a decryption key.
 * Isolation between products is therefore by credential/destination, not by prefix
 * (docs/backup/NEON_BACKUP_DESTINATION_PROPOSAL.md).
 */
export function objectKeys({ product, service, backup_id }, locatorKey) {
  assertProduct(product);
  if (!ID.test(service ?? '') || !ID.test(backup_id ?? '')) throw new BackupRefusal('invalid_key', 'service or backup id');
  assertLocatorKey(locatorKey);
  const name = (role, extra = '') => createHmac('sha256', locatorKey).update(JSON.stringify(['wasla-backup-locator/1', role, product, service, backup_id, extra])).digest('hex');
  return {
    artefact: name('artefact'), manifest: name('manifest'), seal: name('seal'),
    record: (nonce) => { if (!/^[0-9a-f]{32}$/.test(nonce)) throw new BackupRefusal('invalid_key', 'record nonce'); return { record: name('record', nonce), seal: name('record-seal', nonce) }; },
  };
}

export const LOCATOR_MIN_BYTES = 32;
export function assertLocatorKey(k) {
  if (!Buffer.isBuffer(k) || k.length < LOCATOR_MIN_BYTES) throw new BackupRefusal('no_locator_key', `a locator key of at least ${LOCATOR_MIN_BYTES} bytes is required (opaque object names)`);
}
/** Reads the locator key from a file path (raw bytes, at least 32). The value is never logged. */
export function loadLocatorKey(path) {
  if (!path) throw new BackupRefusal('no_locator_key', 'BACKUP_LOCATOR_KEY (path) is required');
  let k; try { k = readFileSync(path); } catch { throw new BackupRefusal('no_locator_key', 'locator key file unreadable'); }
  assertLocatorKey(k);
  return k;
}

/** Order-independent comparison of two inventories. Returns a list of differences. */
export function diffInventory(expected, actual) {
  const key = (t) => `${t.schema ?? ''}.${t.name}`;
  const a = new Map(actual.map((t) => [key(t), t]));
  const out = [];
  for (const t of expected) {
    const got = a.get(key(t));
    if (!got) { out.push({ table: key(t), problem: 'missing' }); continue; }
    if (got.rows !== t.rows) out.push({ table: key(t), problem: 'rows', expected: t.rows, actual: got.rows });
    if (got.hash !== t.hash) out.push({ table: key(t), problem: 'hash' });
    a.delete(key(t));
  }
  for (const k of a.keys()) out.push({ table: k, problem: 'unexpected' });
  return out;
}
