// Local filesystem / mounted volume destination. Create-only is atomic: the
// object is written to a temp name in the same directory and published with
// link(2), which fails with EEXIST and never replaces a file (rename would).
// Published files are 0444. There is no delete.
import { copyFileSync, chmodSync, existsSync, linkSync, mkdirSync, readdirSync, statSync, unlinkSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { randomBytes } from 'node:crypto';
import { BackupRefusal } from '../crypto.mjs';
import { assertSafeKey } from '../contract.mjs';

export function createLocalStorage({ root, id = 'local' }) {
  if (!root) throw new BackupRefusal('no_backup_destination', 'local destination root is empty');
  const base = resolve(root);
  const pathOf = (key) => {
    assertSafeKey(key); // B-2: one rule on every destination, not only a path check
    const p = resolve(base, key);
    if (!p.startsWith(base + sep)) throw new BackupRefusal('invalid_key', 'key escapes the destination root');
    return p;
  };
  return {
    id,
    capabilities: { create_only: 'atomic', versioning: false, lifecycle: false, worm: false, multi_region: false },
    async put(key, file) {
      const dest = pathOf(key);
      mkdirSync(dirname(dest), { recursive: true, mode: 0o700 });
      if (existsSync(dest)) throw new BackupRefusal('already_exists_write_once', `object ${key} exists and is never replaced`);
      const tmp = `${dest}.tmp-${randomBytes(8).toString('hex')}`; // no pid/time in names
      copyFileSync(file, tmp);
      chmodSync(tmp, 0o444);
      try { linkSync(tmp, dest); }
      catch (e) { if (e.code === 'EEXIST') throw new BackupRefusal('already_exists_write_once', `object ${key} exists and is never replaced`); throw e; }
      finally { unlinkSync(tmp); }
      return { key, bytes: statSync(dest).size, stored_at: new Date().toISOString() };
    },
    async get(key, destPath) { copyFileSync(pathOf(key), destPath); },
    async head(key) { const p = pathOf(key); return existsSync(p) ? { bytes: statSync(p).size } : null; },
    async list(prefix = '') {
      const out = [];
      const walk = (d) => { if (!existsSync(d)) return; for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) walk(p); else if (!e.name.includes('.tmp-')) out.push(relative(base, p).split(sep).join('/')); } };
      walk(base);
      return out.filter((k) => k.startsWith(prefix)).sort();
    },
  };
}
