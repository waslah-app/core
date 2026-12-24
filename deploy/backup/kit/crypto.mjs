// Client-side encryption with age, before anything reaches a destination.
// The backup side holds only public recipients; the restore identity (private key)
// is a separate secret, held apart from storage credentials (docs/adr/0040 §Security).
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';

const RECIPIENT = /^age1[0-9a-z]{58}$/;

export function parseRecipients(text) {
  const list = String(text ?? '').split(/[\s,]+/).filter(Boolean);
  if (list.length === 0) throw new BackupRefusal('no_age_recipient', 'no recipient: an unencrypted backup is never written');
  for (const r of list) if (!RECIPIENT.test(r)) throw new BackupRefusal('malformed_age_recipient', 'a recipient is not an age X25519 public key');
  return list;
}

/** Non-secret key id: first 16 hex of sha256(recipient). Lets a rotation be traced without naming the key. */
export const keyId = (recipient) => 'age:' + createHash('sha256').update(recipient).digest('hex').slice(0, 16);

/** Spawns `age -r … -o out`; returns { stdin, done } — write plaintext into stdin. */
export function encryptTo(outPath, recipients) {
  const args = recipients.flatMap((r) => ['-r', r]).concat(['-o', outPath]);
  const p = spawn('age', args, { stdio: ['pipe', 'ignore', 'pipe'] });
  const done = exitOf(p, 'age-encrypt');
  // The caller may fail before awaiting `done` (e.g. the dump fails): never leave an
  // unhandled rejection that would mask the real cause (review core#193 B-3).
  done.catch(() => {});
  p.stdin.on('error', () => {}); // age exiting early surfaces through its exit code
  return { stdin: p.stdin, done, kill: () => { if (p.exitCode === null) p.kill('SIGTERM'); } };
}

/** Encrypts a small file (manifest, verification record) to the same recipients. */
export async function encryptFile(inPath, outPath, recipients) {
  const enc = encryptTo(outPath, recipients);
  await pipeline(createReadStream(inPath), enc.stdin);
  await enc.done;
}

/** Decrypts a small file; fails closed with the age reason redacted. */
export async function decryptFile(inPath, outPath, identityPath) {
  const p = spawn('age', ['-d', '-i', identityPath, '-o', outPath, inPath], { stdio: ['ignore', 'ignore', 'pipe'] });
  await exitOf(p, 'age-decrypt');
}

/** Spawns `age -d -i identity file`; returns { stdout, done }. */
export function decryptFrom(inPath, identityPath) {
  const p = spawn('age', ['-d', '-i', identityPath, inPath], { stdio: ['ignore', 'pipe', 'pipe'] });
  const done = exitOf(p, 'age-decrypt');
  done.catch(() => {});
  return { stdout: p.stdout, done, kill: () => { if (p.exitCode === null) p.kill('SIGTERM'); } };
}

export function exitOf(proc, stage) {
  let err = '';
  proc.stderr?.on('data', (d) => { if (err.length < 4000) err += d; });
  return new Promise((resolve, reject) => {
    proc.on('error', (e) => reject(new BackupFailure(stage, e.message)));
    proc.on('close', (code) => code === 0 ? resolve() : reject(new BackupFailure(stage, `exit ${code}: ${redact(err.trim())}`)));
  });
}

export async function sha256File(path) {
  const h = createHash('sha256');
  let bytes = 0;
  for await (const chunk of createReadStream(path)) { h.update(chunk); bytes += chunk.length; }
  return { sha256: h.digest('hex'), bytes };
}

/** Removes anything URL- or password-shaped from text that may reach a log. */
export function redact(text) {
  return String(text)
    .replace(/[a-z][a-z0-9+.-]*:\/\/[^\s'"]+/gi, '<redacted-url>')
    .replace(/password=[^\s&]+/gi, 'password=<redacted>')
    .replace(/AGE-SECRET-KEY-[0-9A-Z]+/g, '<redacted-key>');
}

/** Refused before anything was written (exit 2). */
export class BackupRefusal extends Error {
  constructor(reason, detail) { super(`${reason}: ${detail}`); this.reason = reason; this.exitCode = 2; }
}
/** Failed during the run (exit 1); partial output is withdrawn. */
export class BackupFailure extends Error {
  constructor(stage, detail) { super(`${stage}: ${detail}`); this.stage = stage; this.exitCode = 1; }
}
