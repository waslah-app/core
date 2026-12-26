/**
 * CORE's half of the trust-network migration (trust/docs/migration/TRUST_OWNERSHIP_MIGRATION.md
 * step 4): read the five frozen `trust_*` tables of migration 0023, translate every CORE
 * `identity_id` into the WASLA Trust account it is linked to, and write a batch that carries
 * **only Trust account ids**.
 *
 * Why CORE does this and not Trust: Trust never stores a CORE identity id (a database
 * constraint in Trust's `trust_core_link`), so CORE is the only party that can say which
 * Trust account an identity is. The translation table is `account_link` with
 * `system = 'wasla-trust'` and `status = 'active'` (ADR 0027), and nothing else: no match by
 * name, phone or e-mail.
 *
 * What this module guarantees, and the tests in tests/trust-network-export.test.ts check:
 *
 *  - It only reads. The whole export runs in one `REPEATABLE READ READ ONLY` transaction, so
 *    the five tables are read as one snapshot and PostgreSQL itself refuses any write.
 *  - An edge leaves CORE only if both of its ends are linked. Everything else stays frozen
 *    in CORE (ADR 0039 already refuses new writes) and is counted by reason in the report.
 *  - An endorsement leaves CORE only if both consents stand (endorser gave it and did not
 *    withdraw, subject accepted it and did not hide it). No consent is composed.
 *  - An invitation that has expired at `as_of` is not exported.
 *  - The batch contains no CORE identity id anywhere: every identity id read is collected and
 *    the serialised batch is searched for each one before it is returned.
 *  - Every timestamp keeps its microseconds (formatted by PostgreSQL, never through `Date`).
 *  - Each table has a content checksum over canonical lines (the same rule Trust's importer
 *    recomputes), and the report carries a snapshot checksum of the raw source tables so the
 *    operator can prove afterwards that the source did not change.
 *
 * The report (`coreReport`) is CORE-internal: it lists frozen rows by their CORE keys so the
 * owner can act on them, and it is never sent to Trust.
 */
import { createHash, randomUUID } from "node:crypto";
import ConnectionParameters from "pg/lib/connection-parameters.js";

export const BATCH_FORMAT = "wasla.trust-network-export.v1";
export const REPORT_FORMAT = "wasla.trust-network-export-report.v1";
export const TRUST_SYSTEM = "wasla-trust";

/** Canonical field order per batch table. Trust's importer uses the same lists. */
export const FIELDS = Object.freeze({
  relationships: ["owner_account_id", "counterpart_account_id", "state", "created_at", "updated_at"],
  circles: ["source_circle_id", "owner_account_id", "circle_type", "name", "created_at"],
  circle_members: [
    "source_circle_id",
    "member_account_id",
    "status",
    "invited_by_account_id",
    "note",
    "hidden_from_member",
    "invited_at",
    "expires_at",
    "joined_at",
    "notification_policy",
  ],
  consent_log: [
    "source_consent_id",
    "source_circle_id",
    "circle_deleted",
    "actor_account_id",
    "subject_account_id",
    "action",
    "created_at",
  ],
  endorsements: [
    "endorser_account_id",
    "subject_account_id",
    "endorser_consented_at",
    "subject_consented_at",
    "endorser_revoked_at",
    "subject_revoked_at",
    "updated_at",
  ],
});

export const SOURCE_TABLE = Object.freeze({
  relationships: "trust_relationship",
  circles: "trust_circle",
  circle_members: "trust_circle_member",
  consent_log: "trust_consent_log",
  endorsements: "trust_endorsement",
});

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function sha256(text) {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

/** One row as one canonical line: a JSON array of its fields in FIELDS order. */
export function canonicalLine(table, row) {
  return JSON.stringify(FIELDS[table].map((f) => (row[f] === undefined ? null : row[f])));
}

/** A table's checksum: sha256 of its canonical lines, sorted by code unit, joined by "\n". */
export function tableChecksum(table, rows) {
  return sha256(
    rows
      .map((r) => canonicalLine(table, r))
      .sort()
      .join("\n"),
  );
}

/** The source key Trust stores as provenance: Trust account ids and CORE circle/consent uuids only. */
export function sourceRowKey(table, row) {
  switch (table) {
    case "relationships":
      return `${row.owner_account_id}:${row.counterpart_account_id}`;
    case "circles":
      return row.source_circle_id;
    case "circle_members":
      return `${row.source_circle_id}:${row.member_account_id}`;
    case "consent_log":
      return row.source_consent_id;
    case "endorsements":
      return `${row.endorser_account_id}:${row.subject_account_id}`;
    default:
      throw new Error(`unknown table ${table}`);
  }
}

/** ISO-8601 UTC with microseconds, produced by PostgreSQL so nothing is rounded through Date. */
const ts = (column) => `to_char(${column} at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')`;

/**
 * Snapshot checksum of the raw source tables: every row, every column, ordered by primary key.
 * Computed inside PostgreSQL so it covers columns this module does not export as well.
 */
export const SNAPSHOT_SQL = {
  trust_relationship: `select count(*)::int as rows, encode(sha256(convert_to(coalesce(string_agg(row_to_json(t)::text, E'\\n' order by owner_identity_id, counterpart_identity_id), ''), 'UTF8')), 'hex') as sha256 from trust_relationship t`,
  trust_circle: `select count(*)::int as rows, encode(sha256(convert_to(coalesce(string_agg(row_to_json(t)::text, E'\\n' order by circle_id), ''), 'UTF8')), 'hex') as sha256 from trust_circle t`,
  trust_circle_member: `select count(*)::int as rows, encode(sha256(convert_to(coalesce(string_agg(row_to_json(t)::text, E'\\n' order by circle_id, member_identity_id), ''), 'UTF8')), 'hex') as sha256 from trust_circle_member t`,
  trust_consent_log: `select count(*)::int as rows, encode(sha256(convert_to(coalesce(string_agg(row_to_json(t)::text, E'\\n' order by consent_id), ''), 'UTF8')), 'hex') as sha256 from trust_consent_log t`,
  trust_endorsement: `select count(*)::int as rows, encode(sha256(convert_to(coalesce(string_agg(row_to_json(t)::text, E'\\n' order by endorser_identity_id, subject_identity_id), ''), 'UTF8')), 'hex') as sha256 from trust_endorsement t`,
  account_link: `select count(*)::int as rows, encode(sha256(convert_to(coalesce(string_agg(row_to_json(t)::text, E'\\n' order by account_link_id), ''), 'UTF8')), 'hex') as sha256 from account_link t`,
};

export async function sourceSnapshot(client) {
  const out = {};
  for (const [table, sql] of Object.entries(SNAPSHOT_SQL)) {
    const { rows } = await client.query(sql);
    out[table] = { rows: rows[0].rows, sha256: rows[0].sha256 };
  }
  return out;
}

function bump(counter, reason) {
  counter[reason] = (counter[reason] ?? 0) + 1;
}

/**
 * Reads, translates and returns `{ batch, batchText, batchSha256, coreReport }`.
 * `client` is a connected `pg.Client`; this function opens and closes its own transaction.
 */
export async function exportTrustNetwork(
  client,
  { asOf = undefined, exportId = randomUUID(), now = () => new Date(), allowEmpty = false } = {},
) {
  await beginReadOnlySnapshot(client);
  try {
    const asOfText = (
      await client.query(`select ${ts("coalesce($1::timestamptz, now())")} as as_of`, [asOf ?? null])
    ).rows[0].as_of;

    // The translation table. A link whose account_id is not a Trust account uuid is not a link
    // Trust can honour, so it is treated as no link (and counted).
    const links = new Map();
    const badLinks = [];
    for (const r of (
      await client.query(
        `select identity_id::text as identity_id, account_id, account_link_id::text as account_link_id
           from account_link where system = $1 and status = 'active'`,
        [TRUST_SYSTEM],
      )
    ).rows) {
      if (UUID.test(r.account_id)) links.set(r.identity_id, { account_id: r.account_id, account_link_id: r.account_link_id });
      else badLinks.push(r.account_link_id);
    }
    const seenIdentities = new Set();
    const tr = (identityId) => {
      if (identityId === null) return null;
      seenIdentities.add(identityId);
      return links.get(identityId) ?? undefined;
    };
    const usedAccounts = new Map();
    const use = (link) => {
      usedAccounts.set(link.account_id, link.account_link_id);
      return link.account_id;
    };

    const counts = {};
    const frozen = [];
    const freeze = (table, reason, key) => {
      bump(counts[table].frozen, reason);
      frozen.push({ table: SOURCE_TABLE[table], reason, key });
    };
    for (const t of Object.keys(FIELDS)) counts[t] = { source: 0, exported: 0, frozen: {} };
    const out = { relationships: [], circles: [], circle_members: [], consent_log: [], endorsements: [] };

    // ── relationships ─────────────────────────────────────────────────────────
    for (const r of (
      await client.query(
        `select owner_identity_id::text as o, counterpart_identity_id::text as c, state,
                ${ts("created_at")} as created_at, ${ts("updated_at")} as updated_at
           from trust_relationship order by owner_identity_id, counterpart_identity_id`,
      )
    ).rows) {
      counts.relationships.source += 1;
      const o = tr(r.o);
      const c = tr(r.c);
      if (!o || !c) {
        freeze("relationships", !o && !c ? "both_unlinked" : !o ? "owner_unlinked" : "counterpart_unlinked", { owner_identity_id: r.o, counterpart_identity_id: r.c });
        continue;
      }
      out.relationships.push({
        owner_account_id: use(o),
        counterpart_account_id: use(c),
        state: r.state,
        created_at: r.created_at,
        updated_at: r.updated_at,
      });
    }

    // ── circles ───────────────────────────────────────────────────────────────
    const circleState = new Map(); // core circle id -> "exported" | "frozen"
    for (const r of (
      await client.query(
        `select circle_id::text as id, owner_identity_id::text as o, name, circle_type, ${ts("created_at")} as created_at
           from trust_circle order by circle_id`,
      )
    ).rows) {
      counts.circles.source += 1;
      const o = tr(r.o);
      if (!o) {
        circleState.set(r.id, "frozen");
        freeze("circles", "owner_unlinked", { circle_id: r.id, owner_identity_id: r.o });
        continue;
      }
      circleState.set(r.id, "exported");
      out.circles.push({
        source_circle_id: r.id,
        owner_account_id: use(o),
        circle_type: r.circle_type,
        name: r.name,
        created_at: r.created_at,
      });
    }

    // ── circle members ────────────────────────────────────────────────────────
    for (const r of (
      await client.query(
        `select circle_id::text as circle_id, member_identity_id::text as m, status, invited_by_identity_id::text as by,
                note, hidden_from_member, ${ts("invited_at")} as invited_at, ${ts("expires_at")} as expires_at,
                ${ts("joined_at")} as joined_at, notification_policy,
                (status = 'invited' and expires_at <= $1::timestamptz) as expired
           from trust_circle_member order by circle_id, member_identity_id`,
        [asOfText],
      )
    ).rows) {
      counts.circle_members.source += 1;
      const key = { circle_id: r.circle_id, member_identity_id: r.m };
      const m = tr(r.m);
      const by = tr(r.by);
      if (r.expired) {
        freeze("circle_members", "expired_invite", key);
        continue;
      }
      if (circleState.get(r.circle_id) !== "exported") {
        freeze("circle_members", "circle_frozen", key);
        continue;
      }
      if (!m) {
        freeze("circle_members", "member_unlinked", key);
        continue;
      }
      if (r.by !== null && !by) bump(counts.circle_members, "invited_by_unlinked_nulled");
      out.circle_members.push({
        source_circle_id: r.circle_id,
        member_account_id: use(m),
        status: r.status,
        invited_by_account_id: by ? use(by) : null,
        note: r.note,
        hidden_from_member: r.hidden_from_member,
        invited_at: r.invited_at,
        expires_at: r.expires_at,
        joined_at: r.joined_at,
        notification_policy: r.notification_policy,
      });
    }

    // ── consent log ───────────────────────────────────────────────────────────
    for (const r of (
      await client.query(
        `select consent_id::text as id, circle_id::text as circle_id, actor_identity_id::text as a,
                subject_identity_id::text as s, action, ${ts("created_at")} as created_at
           from trust_consent_log order by consent_id`,
      )
    ).rows) {
      counts.consent_log.source += 1;
      const key = { consent_id: r.id };
      const a = tr(r.a);
      const s = tr(r.s);
      const state = r.circle_id === null ? "none" : (circleState.get(r.circle_id) ?? "deleted");
      if (state === "frozen") {
        freeze("consent_log", "circle_frozen", key);
        continue;
      }
      if (r.a !== null && !a) {
        freeze("consent_log", "actor_unlinked", key);
        continue;
      }
      if (r.s !== null && !s) {
        freeze("consent_log", "subject_unlinked", key);
        continue;
      }
      out.consent_log.push({
        source_consent_id: r.id,
        source_circle_id: r.circle_id,
        circle_deleted: state === "deleted",
        actor_account_id: a ? use(a) : null,
        subject_account_id: s ? use(s) : null,
        action: r.action,
        created_at: r.created_at,
      });
    }

    // ── endorsements ──────────────────────────────────────────────────────────
    for (const r of (
      await client.query(
        `select endorser_identity_id::text as e, subject_identity_id::text as s,
                ${ts("endorser_consented_at")} as endorser_consented_at, ${ts("subject_consented_at")} as subject_consented_at,
                ${ts("endorser_revoked_at")} as endorser_revoked_at, ${ts("subject_revoked_at")} as subject_revoked_at,
                ${ts("updated_at")} as updated_at
           from trust_endorsement order by endorser_identity_id, subject_identity_id`,
      )
    ).rows) {
      counts.endorsements.source += 1;
      const key = { endorser_identity_id: r.e, subject_identity_id: r.s };
      const e = tr(r.e);
      const s = tr(r.s);
      const mutual = r.subject_consented_at !== null && r.endorser_revoked_at === null && r.subject_revoked_at === null;
      if (!mutual) {
        freeze("endorsements", "not_mutual", key);
        continue;
      }
      if (!e || !s) {
        freeze("endorsements", !e && !s ? "both_unlinked" : !e ? "endorser_unlinked" : "subject_unlinked", key);
        continue;
      }
      out.endorsements.push({
        endorser_account_id: use(e),
        subject_account_id: use(s),
        endorser_consented_at: r.endorser_consented_at,
        subject_consented_at: r.subject_consented_at,
        endorser_revoked_at: r.endorser_revoked_at,
        subject_revoked_at: r.subject_revoked_at,
        updated_at: r.updated_at,
      });
    }

    const snapshot = await sourceSnapshot(client);
    await client.query("commit");

    for (const t of Object.keys(FIELDS)) counts[t].exported = out[t].length;
    const checksums = {};
    for (const t of Object.keys(FIELDS)) checksums[t] = tableChecksum(t, out[t]);

    const batch = {
      format: BATCH_FORMAT,
      source_system: "core",
      export_id: exportId,
      exported_at: now().toISOString(),
      as_of: asOfText,
      accounts: [...usedAccounts.entries()]
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([account_id, account_link_id]) => ({ account_id, account_link_id })),
      counts: Object.fromEntries(Object.keys(FIELDS).map((t) => [t, out[t].length])),
      checksums,
      ...out,
    };
    // An export with nothing in it is far more often a wrong database, a wrong role or a wrong
    // `as_of` than a real empty network, so it is refused unless the caller says it is expected.
    if (!allowEmpty && Object.keys(FIELDS).every((t) => out[t].length === 0)) {
      const source = Object.fromEntries(Object.keys(FIELDS).map((t) => [t, counts[t].source]));
      throw new EmptyExportError(`export refused: every table exported zero rows (source rows ${JSON.stringify(source)}); pass --allow-empty if that is expected`);
    }
    const batchText = `${JSON.stringify(batch, null, 1)}\n`;

    // The rule this whole step rests on: no CORE identity id leaves CORE.
    for (const id of seenIdentities) {
      if (batchText.includes(id)) throw new Error("export refused: a CORE identity id would leave CORE in the batch");
    }

    const batchSha256 = sha256(batchText);
    const coreReport = {
      format: REPORT_FORMAT,
      core_internal: true,
      export_id: exportId,
      as_of: asOfText,
      batch_sha256: batchSha256,
      linked_trust_accounts: links.size,
      invalid_trust_links: badLinks.length,
      counts,
      source_snapshot: snapshot,
      frozen,
    };
    return { batch, batchText, batchSha256, coreReport };
  } catch (error) {
    await client.query("rollback").catch(() => {});
    throw error;
  }
}

/** Compares a fresh snapshot with the one an earlier export recorded. */
export async function verifySourceUnchanged(client, coreReport) {
  await beginReadOnlySnapshot(client);
  try {
    const now = await sourceSnapshot(client);
    await client.query("commit");
    const differences = Object.keys(SNAPSHOT_SQL).filter(
      (t) => now[t].rows !== coreReport.source_snapshot[t]?.rows || now[t].sha256 !== coreReport.source_snapshot[t]?.sha256,
    );
    return { unchanged: differences.length === 0, differences, snapshot: now };
  } catch (error) {
    await client.query("rollback").catch(() => {});
    throw error;
  }
}

/** Refused because every table exported zero rows (see `allowEmpty`). */
export class EmptyExportError extends Error {
  constructor(message) {
    super(message);
    this.name = "EmptyExportError";
  }
}

/**
 * One read-only snapshot with row security off. Migration 0035 gives every RLS table without a
 * principal policy the transitional policy `wasla_core_app_transitional`, which admits only
 * `wasla_core_app`: any other role without BYPASSRLS reads **zero rows, silently**, and an export
 * would leave with an empty batch and a snapshot that "did not change". With
 * `row_security = off`, PostgreSQL raises "query would be affected by row-level security policy"
 * instead, so the export runs as a role that really sees every row (a superuser or the table
 * owner) or not at all.
 */
async function beginReadOnlySnapshot(client) {
  await client.query("begin isolation level repeatable read read only");
  await client.query("set local row_security = off");
}

export const LOOPBACK_HOSTS = Object.freeze(["127.0.0.1", "localhost", "::1"]);

function queryParams(url) {
  const q = url.indexOf("?");
  return new URLSearchParams(q >= 0 ? url.slice(q + 1) : "");
}

/**
 * Where `pg` will really connect, read the way `pg.Client` reads it: through pg's own
 * `ConnectionParameters` (pg-connection-string's `parse()` plus PGHOST and the other
 * environment defaults), not through `new URL().hostname`. `?host=` overrides the URL's host
 * there, a comma list is several hosts, and a value starting with `/` is a unix-socket
 * directory. `hostaddr` (query or PGHOSTADDR) is not used by pg's JavaScript client but is by
 * libpq, so it is reported too and must be loopback as well.
 */
export function connectionTargets(url) {
  const params = new ConnectionParameters(url);
  const hosts = String(params.host ?? "")
    .split(",")
    .map((h) => h.trim().replace(/^\[(.+)\]$/, "$1"));
  const hostaddrs = [...queryParams(url).getAll("hostaddr"), ...(process.env.PGHOSTADDR ? [process.env.PGHOSTADDR] : [])]
    .flatMap((v) => v.split(","))
    .map((h) => h.trim().replace(/^\[(.+)\]$/, "$1"));
  return { hosts, hostaddrs };
}

/**
 * Only loopback TCP unless the caller says otherwise (step 4 runs on a disposable copy). Every
 * host of a multi-host list and every hostaddr must be loopback; a unix-socket path is refused
 * because the socket's far side cannot be told from the path (it may be a proxy to anywhere).
 */
export function assertDisposableHost(url, { allowNonLoopback = false } = {}) {
  if (allowNonLoopback) return;
  let targets;
  try {
    targets = connectionTargets(url);
  } catch (error) {
    throw new Error(`refusing a database URL that cannot be parsed (${error.message})`);
  }
  for (const host of targets.hosts) {
    if (host.startsWith("/")) throw new Error(`refusing unix-socket database host '${host}' (only loopback TCP; step 4 runs on a disposable copy)`);
    if (!LOOPBACK_HOSTS.includes(host)) {
      throw new Error(`refusing non-loopback database host '${host}' (step 4 runs on a disposable copy; see the migration plan)`);
    }
  }
  for (const addr of targets.hostaddrs) {
    if (!LOOPBACK_HOSTS.includes(addr)) throw new Error(`refusing non-loopback database hostaddr '${addr}' (step 4 runs on a disposable copy)`);
  }
}
