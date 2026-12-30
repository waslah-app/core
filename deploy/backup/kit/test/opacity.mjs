// B-5 opacity check for one stored object (review core#193; flake core#217).
//
// Names: unchanged — every forbidden word is searched in the object name.
// Seals: unchanged — exact keys, schema words only, and the forbidden words.
// age objects: the forbidden words are searched in every header field that is not
//   random by design — the version line, each stanza's type tag, and the arguments
//   and body of any grease stanza — after checking that every other header byte is
//   base64 of the exact length the age v1 grammar fixes. The payload after the MAC
//   line is ChaCha20-Poly1305 ciphertext: searching it for a 4-byte word is a random
//   hit, not a leak (core#217: "dump" in 9a92a854…, PG18 PR run 52694574502).
// Out of scope, by design: the X25519 share, the X25519 body and the MAC are 32 random
//   bytes each (43 base64 characters). The grammar fixes their length and alphabet,
//   but a word *inside* one of them cannot be told apart from randomness, so it is
//   not searched there (review R10-218-01).
//
// Messages name the word and the object name only; no decoded or raw content is
// ever printed, here or in CI.
import assert from 'node:assert/strict';

export const AGE_VERSION_LINE = 'age-encryption.org/v1';
const B64 = /^[A-Za-z0-9+/]+$/;
const B64_32 = /^[A-Za-z0-9+/]{43}$/; // 32 bytes, unpadded (X25519 share, file key body, MAC)
const SEAL_WORDS = ['v', 'objects', 'signature', 'artefact', 'manifest', 'record', 'name', 'sha256', 'bytes'];

/** Returns the searchable header text (version line, stanza tags, grease arguments and bodies); throws on any byte outside the grammar. */
export function ageHeaderSkeleton(b, n) {
  const macAt = b.indexOf('\n--- ');
  assert.ok(macAt > 0, `age header has a MAC line: ${n}`);
  const macEnd = b.indexOf('\n', macAt + 5);
  assert.ok(macEnd > 0, `age MAC line ends: ${n}`);
  assert.match(b.subarray(macAt + 5, macEnd).toString('latin1'), B64_32, `age MAC is 32 bytes of base64: ${n}`);
  const lines = b.subarray(0, macAt).toString('latin1').split('\n');
  assert.equal(lines[0], AGE_VERSION_LINE, `age version line: ${n}`);
  const searchable = [AGE_VERSION_LINE];
  let open = null; // the stanza whose body is being read
  for (const l of lines.slice(1)) {
    if (l.startsWith('-> ')) {
      assert.ok(open === null || open.closed, `previous stanza body ends with a short line: ${n}`);
      const [tag, ...args] = l.slice(3).split(' ');
      assert.ok(tag === 'X25519' || /^[\x21-\x7e]+-grease$/.test(tag), `age stanza type is X25519 or grease: ${n}`);
      if (tag === 'X25519') { assert.equal(args.length, 1, `X25519 stanza has one argument: ${n}`); assert.match(args[0], B64_32, `X25519 share is 32 bytes of base64: ${n}`); }
      else for (const a of args) { assert.match(a, B64, `grease argument is base64: ${n}`); searchable.push(a); }
      searchable.push(tag);
      open = { tag, closed: false, lines: 0 };
    } else {
      assert.ok(open !== null && !open.closed, `header line outside a stanza: ${n}`);
      assert.ok(l === '' || B64.test(l), `stanza body is base64: ${n}`);
      assert.ok(l.length <= 64, `stanza body line is at most 64 columns: ${n}`);
      open.lines += 1;
      if (l.length < 64) open.closed = true;
      if (open.tag === 'X25519') assert.ok(open.lines === 1 && B64_32.test(l), `X25519 body is one 32-byte line: ${n}`);
      else searchable.push(l);
    }
  }
  assert.ok(open !== null && open.closed, `age header has at least one complete stanza: ${n}`);
  return searchable.join('\n');
}

/** B-5 for one object: `b` its bytes, `n` its name, `forbidden` the words that must not appear. */
export function assertOpaqueObject(n, b, forbidden) {
  assert.match(n, /^[0-9a-f]{64}$/, `opaque name: ${n}`);
  for (const word of forbidden) assert.ok(!n.includes(word), `"${word}" visible in the name ${n}`);
  if (b[0] === 0x7b) { // '{' — a seal
    const seal = JSON.parse(b);
    assert.deepEqual(Object.keys(seal).sort(), ['objects', 'signature', 'v'], 'seal: exactly v, objects, signature');
    assert.equal(seal.v, 2);
    const roles = Object.keys(seal.objects).sort();
    assert.ok(['artefact,manifest', 'manifest,record'].includes(roles.join()), roles.join());
    for (const o of Object.values(seal.objects)) {
      assert.deepEqual(Object.keys(o).sort(), ['bytes', 'name', 'sha256']);
      assert.match(o.name, /^[0-9a-f]{64}$/); assert.match(o.sha256, /^[0-9a-f]{64}$/);
    }
    // the only non-hex, non-number strings in a seal are the fixed role words and the base64 signature
    const words = new Set(JSON.stringify({ ...seal, signature: '' }).match(/[A-Za-z0-9_-]+/g) ?? []);
    for (const w of words) assert.ok(/^[0-9a-f]{64}$/.test(w) || /^[0-9]+$/.test(w) || SEAL_WORDS.includes(w), `unexpected word in seal: ${w}`);
    const text = b.toString('latin1');
    for (const word of forbidden) {
      if (word === 'manifest') continue; // fixed role word of the seal schema
      assert.ok(!text.includes(word), `"${word}" visible in ${n}`);
    }
    return { kind: 'seal', seal };
  }
  assert.equal(b.subarray(0, 21).toString(), AGE_VERSION_LINE, 'every non-seal object is age ciphertext');
  const skeleton = ageHeaderSkeleton(b, n);
  for (const word of forbidden) assert.ok(!skeleton.includes(word), `"${word}" visible in the age header of ${n}`);
  return { kind: 'age' };
}
