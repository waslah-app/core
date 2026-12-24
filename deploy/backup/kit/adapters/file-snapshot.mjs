// File-snapshot database adapter (contract v2), for services whose durable state is
// files rather than a database server — e.g. the Tools control-plane store
// (tools/src/store.ts: one JSON snapshot written atomically, plus the audit log).
// It proves the engine is not PostgreSQL-shaped; it is NOT a hot backup of a
// multi-writer store. The caller must quiesce writers or point it at a copy.
// Archive: for each file, one JSON header line {name,bytes} then the raw bytes.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { BackupRefusal, BackupFailure } from '../crypto.mjs';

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
      if (existsSync(target.directory) && readdirSync(target.directory).length) throw new BackupRefusal('target_exists', 'restore never writes into a non-empty directory');
      mkdirSync(target.directory, { recursive: true, mode: 0o700 });
      const chunks = []; for await (const c of source) chunks.push(c);
      const all = Buffer.concat(chunks); let i = 0;
      while (i < all.length) {
        const nl = all.indexOf(10, i); if (nl < 0) throw new BackupFailure('restore', 'truncated archive');
        const h = JSON.parse(all.subarray(i, nl).toString('utf8'));
        if (!/^[A-Za-z0-9._-]+$/.test(h.name)) throw new BackupFailure('restore', 'unsafe file name in archive');
        const data = all.subarray(nl + 1, nl + 1 + h.bytes); if (data.length !== h.bytes) throw new BackupFailure('restore', 'truncated archive');
        writeFileSync(join(target.directory, h.name), data, { mode: 0o600 }); i = nl + 1 + h.bytes;
      }
    },
    async inventory(target) {
      const names = readdirSync(target.directory).filter((n) => statSync(join(target.directory, n)).isFile());
      return { inventory: inv(names.map((name) => ({ name, data: readFileSync(join(target.directory, name)) }))), schema_hash: null, migration_head: null };
    },
  };
}

function write(stream, data) {
  return new Promise((resolve, reject) => stream.write(data, (e) => (e ? reject(e) : resolve())));
}
