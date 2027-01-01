// CodeQL js/file-system-race #7: restore measured the staged archive with
// statSync(path) and then opened the path again, so the size it trusted could
// belong to a different file than the one it parsed. The size must come from
// the open descriptor. A real swap between two syscalls cannot be scheduled
// deterministically, so this pins the structure; kit.test.mjs covers behaviour.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../adapters/file-snapshot.mjs', import.meta.url), 'utf8');
const restore = src.slice(src.indexOf('async restore('), src.indexOf('async inventory('));

test('restore sizes the archive from its descriptor, not its path', () => {
  assert.ok(restore.length > 0, 'restore() found');
  assert.doesNotMatch(restore, /statSync\(raw\)/, 'no path-based stat of the staged archive');
  assert.match(restore, /const fd = openSync\(raw, 'r'\);\s*try \{\s*const size = fstatSync\(fd\)\.size;/, 'open, then fstat the same fd inside try/finally');
});
