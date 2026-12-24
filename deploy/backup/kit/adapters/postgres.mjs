// PostgreSQL database adapter (contract v2). Uses the PostgreSQL client tools
// (psql, pg_dump, pg_restore) of a major version >= the server's.
//
// Consistency: one psql session opens REPEATABLE READ READ ONLY and exports its
// snapshot; pg_dump --snapshot dumps exactly that snapshot, and the inventory
// is computed in the same session, before COMMIT. row_security=off makes a role
// that cannot bypass RLS fail instead of silently dumping a filtered subset.
//
// Least privilege: by default the adapter refuses a role that can INSERT, UPDATE,
// DELETE or TRUNCATE any user table (requireReadOnlyRole). The CI fixture may
// opt out; a production deployment must not.
import { spawn } from 'node:child_process';
import { BackupFailure, BackupRefusal, exitOf, redact } from '../crypto.mjs';

export const INVENTORY_SQL = `
SELECT coalesce(json_agg(t ORDER BY t.schema, t.name), '[]'::json)
FROM (
  SELECT n.nspname AS schema, c.relname AS name,
         (xpath('/row/n/text()', x))[1]::text::bigint AS rows,
         coalesce((xpath('/row/h/text()', x))[1]::text, '') AS hash
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  CROSS JOIN LATERAL query_to_xml(format(
    'select count(*) as n, encode(sha256(convert_to(coalesce(string_agg(encode(sha256(convert_to(r::text, ''UTF8'')), ''hex''), '''' order by encode(sha256(convert_to(r::text, ''UTF8'')), ''hex'')), ''''), ''UTF8'')), ''hex'') as h from %I.%I r',
    n.nspname, c.relname), false, true, '') AS x
  WHERE c.relkind IN ('r', 'p') AND n.nspname NOT IN ('pg_catalog', 'information_schema')
    AND n.nspname NOT LIKE 'pg_toast%' AND n.nspname NOT LIKE 'pg_temp%'
) t;`;

// Schema fingerprint: columns (type, nullability, default), constraints and indexes of user schemas.
export const SCHEMA_SQL = `
SELECT encode(sha256(convert_to(coalesce(string_agg(l, E'\\n' ORDER BY l), ''), 'UTF8')), 'hex') FROM (
  SELECT format('col %I.%I.%I %s %s %s', n.nspname, c.relname, a.attname, format_type(a.atttypid, a.atttypmod), a.attnotnull, pg_get_expr(d.adbin, d.adrelid)) AS l
  FROM pg_attribute a JOIN pg_class c ON c.oid = a.attrelid JOIN pg_namespace n ON n.oid = c.relnamespace
  LEFT JOIN pg_attrdef d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
  WHERE a.attnum > 0 AND NOT a.attisdropped AND c.relkind IN ('r','p','v','m')
    AND n.nspname NOT IN ('pg_catalog','information_schema') AND n.nspname NOT LIKE 'pg_toast%'
  UNION ALL
  SELECT format('con %I.%I %s', n.nspname, c.relname, pg_get_constraintdef(k.oid))
  FROM pg_constraint k JOIN pg_class c ON c.oid = k.conrelid JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname NOT IN ('pg_catalog','information_schema')
  UNION ALL
  SELECT format('idx %I %s', schemaname, indexdef) FROM pg_indexes WHERE schemaname NOT IN ('pg_catalog','information_schema')
) s;`;

const WRITE_PRIV_SQL = `
SELECT coalesce(bool_or(has_table_privilege(c.oid, 'INSERT, UPDATE, DELETE, TRUNCATE')), false)
FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE c.relkind IN ('r','p') AND n.nspname NOT IN ('pg_catalog','information_schema') AND n.nspname NOT LIKE 'pg_toast%';`;

/** postgresql://user:pass@host:port/db?sslmode=… → libpq environment. The URL never reaches argv or logs. */
export function libpqEnv(url, overrideDb) {
  let u;
  try { u = new URL(url); } catch { throw new BackupRefusal('invalid_database_url', 'not a URL (value not shown)'); }
  if (!/^postgres(ql)?:$/.test(u.protocol)) throw new BackupRefusal('invalid_database_url', 'scheme is not postgresql');
  const env = { PGHOST: decodeURIComponent(u.hostname), PGPORT: u.port || '5432', PGUSER: decodeURIComponent(u.username), PGPASSWORD: decodeURIComponent(u.password), PGDATABASE: overrideDb ?? decodeURIComponent(u.pathname.slice(1) || 'postgres') };
  const qhost = u.searchParams.get('host');
  if (qhost) env.PGHOST = qhost;
  // Review core#193 B-6: off-host connections must authenticate the server. libpq's
  // default (prefer) and require do not check the certificate, so a network attacker
  // could receive the dump or feed a forged one. Only loopback and unix sockets may
  // use another mode. A root CA, if needed, comes from libpq's own PGSSLROOTCERT.
  const ssl = u.searchParams.get('sslmode');
  if (!isLocalHost(env.PGHOST) && ssl !== 'verify-full' && ssl !== 'verify-ca') throw new BackupRefusal('insecure_transport', 'a non-local database requires sslmode=verify-full (or verify-ca)');
  if (ssl) env.PGSSLMODE = ssl;
  return env;
}

/** Loopback names/addresses and unix-socket directories only. */
export function isLocalHost(host) {
  const h = String(host ?? '').replace(/^\[|\]$/g, '');
  if (h === '' || h.startsWith('/')) return true; // libpq: empty -> default socket; '/dir' -> unix socket
  if (h === 'localhost' || h === '::1') return true;
  return /^127\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.test(h);
}

class Session {
  constructor(env, options) {
    this.p = spawn('psql', ['-X', '-qAt', '-v', 'ON_ERROR_STOP=1'], { env: { ...process.env, ...env, PGOPTIONS: options }, stdio: ['pipe', 'pipe', 'pipe'] });
    this.done = exitOf(this.p, 'psql');
    this.done.catch(() => {});
    this.buf = ''; this.waiters = [];
    this.p.stdout.on('data', (d) => { this.buf += d; this.flush(); });
  }
  flush() {
    let i;
    while (this.waiters.length && (i = this.buf.indexOf('__WASLA_END__\n')) >= 0) {
      const out = this.buf.slice(0, i); this.buf = this.buf.slice(i + 14);
      this.waiters.shift().resolve(out.trim());
    }
  }
  query(sql) {
    return new Promise((resolve, reject) => {
      this.waiters.push({ resolve, reject });
      this.done.catch(reject);
      const q = sql.trim().replace(/;*$/, ';');
      this.p.stdin.write(q + '\n\\echo __WASLA_END__\n');
    });
  }
  async close() { this.p.stdin.end('\\q\n'); await this.done; }
}

export function createPostgresAdapter({ url, migrationQuery = null, requireReadOnlyRole = true } = {}) {
  if (!url) throw new BackupRefusal('no_source_database', 'BACKUP_SOURCE_DATABASE_URL is empty');
  const env = libpqEnv(url);
  const readOnly = '-c row_security=off -c default_transaction_read_only=on';

  async function scalar(sessionEnv, sql) {
    const s = new Session(sessionEnv, readOnly);
    try { return await s.query(sql); } finally { await s.close().catch(() => {}); }
  }

  async function inventoryOf(sessionEnv) {
    const s = new Session(sessionEnv, readOnly);
    try {
      await s.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;');
      const tables = JSON.parse(await s.query(INVENTORY_SQL));
      const schema_hash = await s.query(SCHEMA_SQL);
      const migration_head = migrationQuery ? (await s.query(migrationQuery)) || null : null;
      await s.query('COMMIT;');
      return { tables, schema_hash, migration_head };
    } finally { await s.close().catch(() => {}); }
  }

  return {
    engine: 'postgresql',
    async describe() {
      const version = await scalar(env, "SELECT current_setting('server_version');");
      if (requireReadOnlyRole && (await scalar(env, WRITE_PRIV_SQL)) === 't') {
        throw new BackupRefusal('source_role_can_write', 'the backup role can write to a user table; use a read-only role (pg_read_all_data + BYPASSRLS)');
      }
      return { engine: 'postgresql', version, dump_format: 'pg_dump-custom' };
    },
    /** Dumps into sink within one exported snapshot; returns the inventory of that same snapshot. */
    async dump(sink) {
      const s = new Session(env, readOnly);
      try {
        await s.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;');
        const snapshot = await s.query('SELECT pg_export_snapshot();');
        if (!/^[0-9A-F-]+$/i.test(snapshot)) throw new BackupFailure('snapshot', 'no exported snapshot');
        const d = spawn('pg_dump', ['--format=custom', '--no-owner', '--no-privileges', `--snapshot=${snapshot}`], { env: { ...process.env, ...env, PGOPTIONS: '-c row_security=off' }, stdio: ['ignore', 'pipe', 'pipe'] });
        d.stdout.pipe(sink);
        await exitOf(d, 'pg_dump');
        const tables = JSON.parse(await s.query(INVENTORY_SQL));
        const schema_hash = await s.query(SCHEMA_SQL);
        const migration_head = migrationQuery ? (await s.query(migrationQuery)) || null : null;
        await s.query('COMMIT;');
        return { inventory: tables, schema_hash, migration_head, snapshot_consistent: true };
      } finally { await s.close().catch(() => {}); }
    },
    /**
     * target: { adminUrl, database } — the database must NOT exist; it is created here.
     * Restore is one transaction with --exit-on-error: a partial restore leaves nothing.
     */
    async restore(target, source) {
      if (!/^[a-z_][a-z0-9_]{0,62}$/.test(target.database ?? '')) throw new BackupRefusal('invalid_target', 'target database name');
      const admin = libpqEnv(target.adminUrl, 'postgres');
      const exists = await scalar(admin, `SELECT count(*) FROM pg_database WHERE datname = '${target.database}';`);
      if (exists !== '0') throw new BackupRefusal('target_exists', 'restore never writes into an existing database');
      const a = new Session(admin, '');
      try { await a.query(`CREATE DATABASE "${target.database}";`); } finally { await a.close().catch(() => {}); }
      const r = spawn('pg_restore', ['--exit-on-error', '--single-transaction', '--no-owner', '--no-privileges', '-d', target.database], { env: { ...process.env, ...admin, PGDATABASE: target.database }, stdio: ['pipe', 'ignore', 'pipe'] });
      r.stdin.on('error', () => {}); // pg_restore exiting early surfaces through its exit code
      source.pipe(r.stdin);
      await exitOf(r, 'pg_restore');
    },
    async inventory(target) {
      const e = target ? libpqEnv(target.adminUrl, target.database) : env;
      const out = await inventoryOf(e);
      return { inventory: out.tables, schema_hash: out.schema_hash, migration_head: out.migration_head };
    },
    redact,
  };
}
