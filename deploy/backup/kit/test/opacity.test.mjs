// core#217: the B-5 opacity check ignores the random age payload but still catches a
// plain word in the name or in any header field that is not random by design. Pure: no PostgreSQL, no `age` binary. The
// objects are built byte for byte on the age v1 header grammar; the real `age` output
// is exercised by B-5 itself in review-193.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { AGE_VERSION_LINE, assertOpaqueObject } from './opacity.mjs';

const b64 = (n) => randomBytes(n).toString('base64').replace(/=+$/, '');
const NAME = 'a'.repeat(64);
const FORBIDDEN = ['dump', 'wasla', 'wasla-market', 'backup', 'manifest', 'market', 'customer'];

/** An age v1 object: one X25519 stanza, the MAC, then `payload` as the ciphertext body. */
function ageObject({ tag = 'X25519', share = b64(32), body = b64(32), extra = [], payload = randomBytes(256) } = {}) {
  const header = [AGE_VERSION_LINE, `-> ${tag} ${share}`, body, ...extra, `--- ${b64(32)}`].join('\n') + '\n';
  return Buffer.concat([Buffer.from(header, 'latin1'), payload]);
}

const rejects = (n, b, re) => assert.throws(() => assertOpaqueObject(n, b, FORBIDDEN), re);

test('core#217: a forbidden word that occurs by chance in the ciphertext payload is not a leak', () => {
  const b = ageObject({ payload: Buffer.concat([randomBytes(100), Buffer.from('dump', 'latin1'), randomBytes(100)]) });
  // the previous rule searched every byte and failed here (the flake on PG18, PR run 52694574502)
  assert.ok(b.toString('latin1').includes('dump'), 'the payload does contain the bytes');
  assert.deepEqual(assertOpaqueObject(NAME, b, FORBIDDEN), { kind: 'age' });
});

test('core#217 mutation: a plain word as a stanza type is caught', () => {
  rejects(NAME, ageObject({ tag: 'dump-grease' }), /"dump" visible in the age header/);
  rejects(NAME, ageObject({ tag: 'wasla' }), /stanza type is X25519 or grease/);
});

test('core#217 mutation: a plain word elsewhere in the header is caught by the grammar', () => {
  rejects(NAME, ageObject({ share: 'wasla-market' }), /X25519 share is 32 bytes/);
  rejects(NAME, ageObject({ share: `${b64(32)} backup` }), /one argument/);
  rejects(NAME, ageObject({ body: 'dump' }), /X25519 body is one 32-byte line/);
  rejects(NAME, ageObject({ extra: ['market'] }), /header line outside a stanza/);
  rejects(NAME, ageObject({ extra: ['-> X25519 wasla'] }), /X25519 share is 32 bytes/);
  const noMac = Buffer.from(`${AGE_VERSION_LINE}\n-> X25519 ${b64(32)}\n${b64(32)}\nbackup\n`, 'latin1');
  rejects(NAME, noMac, /MAC line/);
});

test('R10-218-01 mutation: a plain word in a grease argument or body is caught', () => {
  const grease = (line, body) => ageObject({ extra: [line, body] });
  rejects(NAME, grease('-> x-grease customer', ''), /"customer" visible in the age header/);
  rejects(NAME, grease('-> x-grease', 'customerorders'), /"customer" visible in the age header/);
  rejects(NAME, grease(`-> x-grease ${b64(8)}`, `${b64(6)}dump`), /"dump" visible in the age header/);
  // a clean grease stanza is accepted: the check does not reject grease as such
  assert.deepEqual(assertOpaqueObject(NAME, grease(`-> x-grease ${b64(8)}`, b64(12)), FORBIDDEN), { kind: 'age' });
});

test('R10-218-01: a word inside a 43-character X25519 share is out of scope (random by design)', () => {
  // documented limit, not a guarantee: the grammar fixes length and alphabet only
  const share = `customer${'A'.repeat(35)}`;
  assert.equal(share.length, 43);
  assert.deepEqual(assertOpaqueObject(NAME, ageObject({ share }), FORBIDDEN), { kind: 'age' });
});

test('core#217 mutation: a plain word in the name is still caught, before the content', () => {
  rejects('dump'.padEnd(64, '0'), ageObject(), /opaque name/);
  rejects(`${'0'.repeat(60)}dump`, ageObject(), /opaque name/);
});

test('core#217: seals keep the exact-schema check', () => {
  const o = { name: 'b'.repeat(64), sha256: 'c'.repeat(64), bytes: 10 };
  const seal = (extra = {}) => Buffer.from(JSON.stringify({ v: 2, objects: { artefact: o, manifest: o }, signature: 'AAAA', ...extra }));
  assert.equal(assertOpaqueObject(NAME, seal(), FORBIDDEN).kind, 'seal');
  rejects(NAME, seal({ note: 'wasla' }), /exactly v, objects, signature/);
  const leaked = Buffer.from(JSON.stringify({ v: 2, objects: { artefact: { ...o, bytes: 10 }, manifest: o }, signature: 'dump' }));
  rejects(NAME, leaked, /"dump" visible in/);
});
