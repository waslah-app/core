// File-snapshot database adapter (contract v2), for services whose durable state is
// files rather than a database server — e.g. the Tools control-plane store
// (tools/src/store.ts: one JSON snapshot written atomically, plus the audit log).
// It proves the engine is not PostgreSQL-shaped; it is NOT a hot backup of a
// multi-writer store. The caller must quiesce writers or point it at a copy.
// Archive: for each file, one JSON header line {name,bytes} then the raw bytes.
import { createHash } from 'node:crypto';
import { closeSync, createWriteStream, existsSync, fstatSync, mkdirSync, mkdtempSync, openSync, readdirSync, readFileSync, readSync, renameSync, rmdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, resolve } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { BackupRefusal, BackupFailure } from '../crypto.mjs';

const SAFE_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,254}$/;
const sha = (b) => createHash('sha256').update(b).digest('hex');

export function createFileSnapshotAdapter({ files }) {
  if (!Array.isArray(files) || files.length === 0) throw new BackupRefusal('no_source_files', 'file list is empty');
  const inv = (entries) => entries.map(({ name, data }) => ({ schema: 'files', name, rows: data.length, hash: sha(data) })).sort((a, b) => a.name.localeCompare(b.name));
  return {
    engine: 'file-snapshot',
    async describe() { return { engine: 'file-snapshot', version: '1', dump_format: 'wasla-framed-files/1' }; },
    async dump(sink) {
      // Read every file first, then write: the inventory and the archive describe the same bytes.
      const entries = files.map((f) => ({ name: basename(f), data: readFileSync(f) }));
      if (new Set(entries.map((e) => e.name)).size !== entries.length) throw new BackupRefusal('duplicate_name', 'two source files share a name');
      for (const e of entries) {
        await write(sink, JSON.stringify({ name: e.name, bytes: e.data.length }) + '\n');
        await write(sink, e.data);
      }
      return { inventory: inv(entries), schema_hash: null, migration_head: null, snapshot_consistent: false };
    },
    async restore(target, source) {
      // Review core#193 B-4: the archive is streamed to a temp file (no whole-archive
      // Buffer), every header is validated BEFORE any file is written (safe name, no
      // duplicates, sizes add up), files are written into a sibling temp directory, and
      // that directory is published with one rename. A refused or truncated archive
      // leaves nothing at the target.
      const dir = resolve(target.directory);
      if (existsSync(dir) && readdirSync(dir).length) throw new BackupRefusal('target_exists', 'restore never writes into a non-empty directory');
      const stage = mkdtempSync(join(dirname(dir), '.restore-stage-'));
      try {
        const raw = join(stage, '.archive');
        await pipeline(source, createWriteStream(raw, { mode: 0o600 }));
        // Size comes from the descriptor that is read, not from a second lookup of the
        // path, so the file measured is the file parsed (CodeQL #7, TOCTOU).
        const fd = openSync(raw, 'r');
        try {
          const size = fstatSync(fd).size;
          const entries = []; const seen = new Set(); let pos = 0;
          while (pos < size) {
            const line = readLine(fd, pos, size);
            let h; try { h = JSON.parse(line.text); } catch { throw new BackupFailure('restore', 'corrupt archive header'); }
            if (typeof h?.name !== 'string' || !Number.isInteger(h.bytes) || h.bytes < 0) throw new BackupFailure('restore', 'corrupt archive header');
            if (h.name === '.' || h.name === '..' || isAbsolute(h.name) || !SAFE_NAME.test(h.name)) throw new BackupRefusal('unsafe_file_name', 'unsafe file name in archive');
            if (seen.has(h.name)) throw new BackupRefusal('duplicate_file_name', 'archive names a file twice');
            seen.add(h.name);
            const start = line.next;
            if (start + h.bytes > size) throw new BackupFailure('restore', 'truncated archive');
            entries.push({ name: h.name, start, bytes: h.bytes });
            pos = start + h.bytes;
          }
          const out = join(stage, 'out');
          mkdirSync(out, { mode: 0o700 });
          for (const e of entries) {
            const buf = Buffer.alloc(e.bytes);
            if (e.bytes) readSync(fd, buf, 0, e.bytes, e.start);
            writeFileSync(join(out, e.name), buf, { mode: 0o600, flag: 'wx' });
          }
          if (existsSync(dir)) rmdirSync(dir); // empty, checked above
          renameSync(out, dir);
        } finally { closeSync(fd); }
      } finally {
        rmSync(stage, { recursive: true, force: true });
      }
    },
    async inventory(target) {
      const names = readdirSync(target.directory).filter((n) => statSync(join(target.directory, n)).isFile());
      return { inventory: inv(names.map((name) => ({ name, data: readFileSync(join(target.directory, name)) }))), schema_hash: null, migration_head: null };
    },
  };
}

function readLine(fd, pos, size) {
  const max = Math.min(4096, size - pos); const buf = Buffer.alloc(max);
  readSync(fd, buf, 0, max, pos);
  const nl = buf.indexOf(10);
  if (nl < 0) throw new BackupFailure('restore', 'truncated archive');
  return { text: buf.subarray(0, nl).toString('utf8'), next: pos + nl + 1 };
}

function write(stream, data) {
  return new Promise((resolve, reject) => stream.write(data, (e) => (e ? reject(e) : resolve())));
}
