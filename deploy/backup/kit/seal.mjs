// Authenticity anchor (contract v2; review core#193 B-1, opaque since the B-5 follow-up).
//
// A seal is a small signed JSON object stored next to a backup. Seal v2 is OPAQUE: it holds
// only what the storage provider already sees, i.e. object names (themselves opaque, see
// contract.mjs objectKeys), ciphertext sha256 and sizes. It carries no product, service,
// backup id, timestamp, kind or signer id.
//
//   { "v": 2, "objects": { "<role>": { "name": <64 hex>, "sha256": <64 hex>, "bytes": <int> }, … },
//     "signature": <base64 Ed25519> }
//
// The signature covers a domain-separated canonical form of { v, objects }. Identity is bound
// without being written down: the names are HMAC(locator key, product/service/backup_id/role),
// so a verifier that recomputes the names for the backup it was ASKED for and finds them in a
// validly signed seal knows the seal was made for that backup. A seal of another backup (or a
// verification record's seal) names other objects and is refused.
//
// Order of operations, fixed (encrypt-then-sign):
//   backup:  dump -> age(artefact)   manifest -> age(manifest)   seal over both ciphertexts -> sign
//   verify:  get seal -> signature verifies under a PINNED key (never from storage)
//            -> names == names recomputed for the requested backup
//            -> encrypted manifest sha256 == seal -> artefact sha256 == seal
//            -> only now decrypt anything -> manifest agrees with the seal -> restore.
// Any failure before "decrypt" is refused without running age and without creating a database.
//
// Not proved by a seal: FRESHNESS. Whoever can delete objects can hide the newest backup and
// leave an older genuine one; that needs an external ledger, which is not implemented.
import { createHash, createPrivateKey, createPublicKey, sign as edSign, verify as edVerify } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { BackupRefusal } from './crypto.mjs';

export const SEAL_VERSION = 2;
const DOMAIN = 'wasla-backup-seal/2\n'; // signed, never stored
const HEX64 = /^[0-9a-f]{64}$/;

/** Non-secret signer id: first 16 hex of sha256(SPKI DER). Used in logs/config, never stored in a seal. */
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

function canonical(v, objects) {
  const roles = Object.keys(objects).sort();
  const o = Object.fromEntries(roles.map((r) => [r, { bytes: objects[r].bytes, name: objects[r].name, sha256: objects[r].sha256 }]));
  return Buffer.from(DOMAIN + JSON.stringify({ objects: o, v }), 'utf8');
}

/** objects: { <role>: { name, sha256, bytes } } — ciphertext objects only. */
export function makeSeal(objects, privateKey) {
  for (const [r, x] of Object.entries(objects)) if (!HEX64.test(x.name) || !HEX64.test(x.sha256) || !Number.isInteger(x.bytes)) throw new BackupRefusal('invalid_seal', `object ${r}`);
  const clean = Object.fromEntries(Object.entries(objects).map(([r, x]) => [r, { name: x.name, sha256: x.sha256, bytes: x.bytes }]));
  return { v: SEAL_VERSION, objects: clean, signature: edSign(null, canonical(SEAL_VERSION, clean), privateKey).toString('base64') };
}

/**
 * Verifies a seal read from storage. `expectNames` = { <role>: <name recomputed by the caller> }.
 * Strict shape (no extra field anywhere), signature under one of the pinned keys, names equal.
 * Throws BackupRefusal('manifest_unauthenticated', …). Returns the seal.
 */
export function openSeal(text, trustedKeys, expectNames) {
  const bad = (why) => { throw new BackupRefusal('manifest_unauthenticated', why); };
  let seal;
  try { seal = JSON.parse(text); } catch { bad('seal is not JSON'); }
  if (!seal || typeof seal !== 'object' || Array.isArray(seal)) bad('seal shape');
  if (Object.keys(seal).sort().join() !== 'objects,signature,v') bad('seal has unexpected fields');
  if (seal.v !== SEAL_VERSION) bad('seal version');
  if (typeof seal.signature !== 'string') bad('seal has no signature');
  const roles = Object.keys(expectNames).sort();
  if (!seal.objects || typeof seal.objects !== 'object' || Object.keys(seal.objects).sort().join() !== roles.join()) bad('seal names other roles');
  for (const r of roles) {
    const x = seal.objects[r];
    if (!x || Object.keys(x).sort().join() !== 'bytes,name,sha256' || !HEX64.test(x.name ?? '') || !HEX64.test(x.sha256 ?? '') || !Number.isInteger(x.bytes) || x.bytes <= 0) bad(`seal object ${r}`);
  }
  const msg = canonical(seal.v, seal.objects);
  const sig = Buffer.from(seal.signature, 'base64');
  const ok = trustedKeys.some((k) => { try { return edVerify(null, msg, k, sig); } catch { return false; } });
  if (!ok) bad('seal signature does not verify under any trusted key');
  for (const r of roles) if (seal.objects[r].name !== expectNames[r]) bad('seal names other objects (another backup, or a record seal)');
  return seal;
}
