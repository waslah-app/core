// Authenticity anchor (contract v2, review core#193 B-1).
//
// A seal is a small signed JSON object stored next to a backup. It binds, with an
// Ed25519 signature, the backup's identity (kind, product, service, backup_id,
// created_at) to the sha256 and size of the two CIPHERTEXT objects (artefact and
// encrypted manifest). Order of operations, fixed:
//
//   backup:  dump -> age(artefact)    manifest -> age(manifest)    seal(sha256 of both) -> sign
//   verify:  get seal -> verify signature with a PINNED key (never from storage)
//            -> seal names the requested backup -> get encrypted manifest, sha256 == seal
//            -> only now decrypt the manifest -> manifest names the same backup and the
//            same artefact hash -> get artefact, sha256 == seal -> only now decrypt/restore.
//
// Encrypt-then-sign: the signature is checked before any decryption and before any
// restore, so an object set that was not produced by a holder of the signing key is
// refused as `manifest_unauthenticated` without touching age or the database.
// The age public recipient is not a secret; the signing key is, and it is held apart
// from storage credentials and from the age restore identity.
//
// The seal reveals only what object names and sizes already reveal to the storage
// provider (product, service, backup_id, sizes, hashes, time). It does not prove
// freshness (an attacker with delete rights could hide the newest backup); that needs
// an external ledger and is listed as not done in README.md.
import { createHash, createPrivateKey, createPublicKey, sign as edSign, verify as edVerify } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { BackupRefusal } from './crypto.mjs';

export const SEAL_FORMAT = 'wasla-backup-seal/1';
const FIELDS = ['format', 'kind', 'product', 'service', 'backup_id', 'created_at', 'objects', 'signer'];

/** Non-secret signer id: first 16 hex of sha256(SPKI DER). */
export function signerId(publicKey) {
  return 'ed25519:' + createHash('sha256').update(publicKey.export({ type: 'spki', format: 'der' })).digest('hex').slice(0, 16);
}

/** Loads an Ed25519 private key (PKCS#8 PEM) from a file path. The path, not the key, is configured. */
export function loadSigningKey(path) {
  if (!path) throw new BackupRefusal('no_signing_key', 'a signing key is required: an unsigned backup cannot be authenticated');
  let key;
  try { key = createPrivateKey(readFileSync(path)); } catch { throw new BackupRefusal('invalid_signing_key', 'signing key file unreadable or not a private key (value not shown)'); }
  if (key.asymmetricKeyType !== 'ed25519') throw new BackupRefusal('invalid_signing_key', 'signing key must be Ed25519');
  return key;
}

/** Loads one or more Ed25519 public keys (concatenated SPKI PEM blocks) from a file path. */
export function loadTrustedSigners(path) {
  if (!path) throw new BackupRefusal('no_trusted_signers', 'trusted signer keys are required to authenticate a backup');
  let text;
  try { text = readFileSync(path, 'utf8'); } catch { throw new BackupRefusal('no_trusted_signers', 'trusted signer file unreadable'); }
  return parseTrustedSigners(text);
}

export function parseTrustedSigners(text) {
  const blocks = String(text).match(/-----BEGIN PUBLIC KEY-----[\s\S]+?-----END PUBLIC KEY-----/g) ?? [];
  const keys = blocks.map((b) => { try { return createPublicKey(b); } catch { return null; } }).filter((k) => k && k.asymmetricKeyType === 'ed25519');
  if (keys.length === 0) throw new BackupRefusal('no_trusted_signers', 'no Ed25519 public key found');
  return keys;
}

function canonical(seal) {
  const o = {};
  for (const f of FIELDS) o[f] = seal[f];
  return Buffer.from(JSON.stringify(o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((x) => [x, v[x]])) : v)), 'utf8');
}

/** objects: { artefact: {key, sha256, bytes}, manifest: {key, sha256, bytes} } (ciphertexts). */
export function makeSeal({ kind, product, service, backup_id, created_at, objects }, privateKey) {
  const seal = { format: SEAL_FORMAT, kind, product, service, backup_id, created_at, objects, signer: signerId(createPublicKey(privateKey)) };
  seal.signature = edSign(null, canonical(seal), privateKey).toString('base64');
  return seal;
}

/**
 * Verifies a seal read from storage against pinned keys and the backup the caller asked for.
 * Throws BackupRefusal('manifest_unauthenticated', …) on any mismatch. Returns the seal.
 */
export function openSeal(text, trustedKeys, expect) {
  const bad = (why) => { throw new BackupRefusal('manifest_unauthenticated', why); };
  let seal;
  try { seal = JSON.parse(text); } catch { bad('seal is not JSON'); }
  if (!seal || seal.format !== SEAL_FORMAT) bad('seal format');
  if (typeof seal.signature !== 'string') bad('seal has no signature');
  const key = trustedKeys.find((k) => signerId(k) === seal.signer);
  if (!key) bad('seal signer is not a trusted key');
  let ok = false;
  try { ok = edVerify(null, canonical(seal), key, Buffer.from(seal.signature, 'base64')); } catch { ok = false; }
  if (!ok) bad('seal signature does not verify');
  for (const f of ['kind', 'product', 'service', 'backup_id']) if (seal[f] !== expect[f]) bad(`seal names another ${f}`);
  for (const o of ['artefact', 'manifest']) {
    const x = seal.objects?.[o];
    if (!x || !/^[0-9a-f]{64}$/.test(x.sha256 ?? '') || !Number.isInteger(x.bytes) || x.bytes <= 0) bad(`seal object ${o}`);
  }
  return seal;
}
