/**
 * CORE's half of the trust-network migration (trust/docs/migration/TRUST_OWNERSHIP_MIGRATION.md
 * step 4): `scripts/lib/trust-network-export.mjs` on a real PostgreSQL with CORE's own schema.
 *
 * Every row here is synthetic. The world: three identities linked to Trust accounts, one with
 * no link, one whose Trust link was unlinked, and one linked only to Move. Each rule of §3/§4 of
 * the plan gets at least one row that obeys it and one that does not:
 *   - an edge leaves only if both ends are linked (otherwise frozen, counted by reason);
 *   - an endorsement leaves only if both consents stand;
 *   - an expired invitation does not leave;
 *   - the batch carries no CORE identity id, and timestamps keep their microseconds;
 *   - the exporter only reads, and the source snapshot proves the tables did not change.
 *
 * Needs DATABASE_URL (the "Verify against PostgreSQL" job); skipped without it.
 */
import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  assertDisposableHost,
  canonicalLine,
  connectionTargets,
  exportTrustNetwork,
  sourceRowKey,
  tableChecksum,
  verifySourceUnchanged,
  type BatchTable,
} from "../scripts/lib/trust-network-export.mjs";

const DATABASE_URL = process.env["DATABASE_URL"];
const run = promisify(execFile);
const ROOT = new URL("..", import.meta.url).pathname;

const id = () => randomUUID();
const ident = { A: id(), B: id(), C: id(), D: id(), E: id(), F: id() };
const acct = { A: id(), B: id(), C: id(), E: id() };
const link = { A: id(), B: id(), C: id(), E: id(), F: id() };
const circle = { X: id(), Y: id(), Z: id(), gone: id() };
const consent = { invite: id(), frozenCircle: id(), deletedCircle: id(), noCircle: id(), unlinkedSubject: id() };
const AS_OF = "2026-12-20T00:00:00.000000Z";

async function seed(c: pg.Client): Promise<void> {
  await c.query(
    `truncate trust_consent_log, trust_endorsement, trust_circle_member, trust_circle, trust_relationship,
              account_link_review_case, account_link, identity cascade`,
  );
  for (const v of Object.values(ident)) {
    await c.query(`insert into identity (identity_id, source_system, created_at, updated_at) values ($1, 'core', now(), now())`, [v]);
  }
  const addLink = (linkId: string, identity: string, system: string, account: string, status = "active") =>
    c.query(
      `insert into account_link (account_link_id, identity_id, system, account_id, basis_channel_type, basis_external_id,
                                 basis_verified_at, status, linked_at, unlinked_at)
       values ($1, $2, $3, $4, 'email', 'synthetic@example.invalid', now(), $5, now(), case when $5 = 'unlinked' then now() end)`,
      [linkId, identity, system, account, status],
    );
  await addLink(link.A, ident.A, "wasla-trust", acct.A);
  await addLink(link.B, ident.B, "wasla-trust", acct.B);
  await addLink(link.C, ident.C, "wasla-trust", acct.C);
  await addLink(link.E, ident.E, "wasla-trust", acct.E, "unlinked");
  await addLink(link.F, ident.F, "wasla-move", "move-account-1");

  const rel = (o: string, cp: string, state: string) =>
    c.query(
      `insert into trust_relationship values ($1, $2, $3, '2026-11-01T10:00:00.123456Z', '2026-11-02T10:00:00.654321Z')`,
      [o, cp, state],
    );
  await rel(ident.A, ident.B, "saved");
  await rel(ident.B, ident.A, "blocked");
  await rel(ident.A, ident.D, "saved"); // counterpart unlinked
  await rel(ident.D, ident.A, "saved"); // owner unlinked
  await rel(ident.C, ident.E, "restricted"); // counterpart's link was unlinked
  await rel(ident.D, ident.F, "saved"); // both unlinked for Trust

  const circ = (cid: string, owner: string, name: string) =>
    c.query(`insert into trust_circle (circle_id, owner_identity_id, name, created_at) values ($1, $2, $3, '2026-11-03T08:00:00.000001Z')`, [cid, owner, name]);
  await circ(circle.X, ident.A, "العائلة");
  await circ(circle.Y, ident.D, "frozen owner");
  await circ(circle.Z, ident.A, "old invites");

  const member = (cid: string, m: string, status: string, by: string | null, expires: string | null, joined: string | null, note: string | null = null) =>
    c.query(
      `insert into trust_circle_member (circle_id, member_identity_id, status, invited_by_identity_id, note, hidden_from_member,
                                        invited_at, expires_at, joined_at, notification_policy)
       values ($1, $2, $3, $4, $5, false, '2026-12-15T09:00:00.000002Z', $6, $7, 'important')`,
      [cid, m, status, by, note, expires, joined],
    );
  await member(circle.X, ident.B, "active", ident.A, null, "2026-12-15T10:00:00.000003Z", "ملاحظة");
  await member(circle.X, ident.C, "invited", ident.D, "2026-12-22T09:00:00.000002Z", null); // live; inviter unlinked -> nulled
  await member(circle.X, ident.E, "invited", ident.A, "2026-12-22T09:00:00.000002Z", null); // member unlinked
  await member(circle.Z, ident.C, "invited", ident.A, "2026-12-19T09:00:00.000002Z", null); // expired at AS_OF
  await member(circle.Y, ident.A, "active", ident.D, null, "2026-12-15T10:00:00Z"); // circle frozen

  const log = (cid: string, circleId: string | null, a: string | null, s: string | null, action: string) =>
    c.query(`insert into trust_consent_log values ($1, $2, $3, $4, $5, '2026-12-15T09:00:00.000009Z')`, [cid, circleId, a, s, action]);
  await log(consent.invite, circle.X, ident.A, ident.B, "circle.invite");
  await log(consent.frozenCircle, circle.Y, ident.D, ident.A, "circle.invite");
  await log(consent.deletedCircle, circle.gone, ident.A, ident.C, "circle.invite");
  await log(consent.noCircle, null, ident.A, null, "endorsement.give");
  await log(consent.unlinkedSubject, circle.X, ident.A, ident.E, "circle.invite");

  const endo = (e: string, s: string, subjectAt: string | null, eRev: string | null, sRev: string | null) =>
    c.query(
      `insert into trust_endorsement values ($1, $2, '2026-12-01T00:00:00.000100Z', $3, $4, $5, '2026-12-02T00:00:00.000200Z')`,
      [e, s, subjectAt, eRev, sRev],
    );
  await endo(ident.A, ident.B, "2026-12-01T12:00:00.000300Z", null, null); // mutual
  await endo(ident.B, ident.C, "2026-12-01T12:00:00Z", "2026-12-05T00:00:00Z", null); // endorser withdrew
  await endo(ident.C, ident.A, null, null, null); // subject never accepted
  await endo(ident.C, ident.B, null, null, "2026-12-06T00:00:00Z"); // subject hid it
  await endo(ident.A, ident.D, "2026-12-01T12:00:00Z", null, null); // mutual, subject unlinked
}

describe.skipIf(!DATABASE_URL)("trust-network export (CORE translates identity ids; migration plan step 4)", () => {
  let client: pg.Client;
  const statements: string[] = [];

  beforeAll(async () => {
    client = new pg.Client({ connectionString: DATABASE_URL });
    await client.connect();
    await seed(client);
  });
  afterAll(async () => {
    await client?.end();
  });

  /** A client that records every statement the exporter sends. */
  function recording(): pg.Client {
    return new Proxy(client, {
      get(target, prop, receiver) {
        if (prop === "query") {
          return (text: string, values?: unknown[]) => {
            statements.push(text);
            return target.query(text, values);
          };
        }
        const v = Reflect.get(target, prop, receiver);
        return typeof v === "function" ? v.bind(target) : v;
      },
    });
  }

  it("exports only edges whose two ends are linked, and counts every frozen row by reason", async () => {
    const { batch, coreReport } = await exportTrustNetwork(client, { asOf: AS_OF });
    expect(batch.counts).toEqual({ relationships: 2, circles: 2, circle_members: 2, consent_log: 3, endorsements: 1 });
    expect(coreReport.counts.relationships).toMatchObject({
      source: 6,
      exported: 2,
      frozen: { counterpart_unlinked: 2, owner_unlinked: 1, both_unlinked: 1 },
    });
    expect(coreReport.counts.circles).toMatchObject({ source: 3, exported: 2, frozen: { owner_unlinked: 1 } });
    expect(coreReport.counts.circle_members).toMatchObject({
      source: 5,
      exported: 2,
      frozen: { expired_invite: 1, member_unlinked: 1, circle_frozen: 1 },
      invited_by_unlinked_nulled: 1,
    });
    expect(coreReport.counts.consent_log).toMatchObject({ source: 5, exported: 3, frozen: { circle_frozen: 1, subject_unlinked: 1 } });
    expect(coreReport.counts.endorsements).toMatchObject({ source: 5, exported: 1, frozen: { not_mutual: 3, subject_unlinked: 1 } });
    // Every source row is either exported or frozen: nothing is silently dropped.
    for (const t of Object.values(coreReport.counts)) {
      const frozen = Object.values(t.frozen).reduce((a, b) => a + b, 0);
      expect(t.exported + frozen).toBe(t.source);
    }
    expect(coreReport.frozen).toHaveLength(Object.values(coreReport.counts).reduce((a, t) => a + Object.values(t.frozen).reduce((x, y) => x + y, 0), 0));
  });

  it("translates through account_link (wasla-trust, active) only, and no CORE identity id is in the batch", async () => {
    const { batch, batchText } = await exportTrustNetwork(client, { asOf: AS_OF });
    for (const v of Object.values(ident)) expect(batchText).not.toContain(v);
    expect(batch.accounts).toEqual(
      [
        { account_id: acct.A, account_link_id: link.A },
        { account_id: acct.B, account_link_id: link.B },
        { account_id: acct.C, account_link_id: link.C },
      ].sort((x, y) => (x.account_id < y.account_id ? -1 : 1)),
    );
    expect(batchText).not.toContain(acct.E); // its link was unlinked
    expect(batchText).not.toContain("move-account-1");
    const rel = batch.relationships.find((r) => r["owner_account_id"] === acct.B);
    expect(rel).toEqual({
      owner_account_id: acct.B,
      counterpart_account_id: acct.A,
      state: "blocked",
      created_at: "2026-11-01T10:00:00.123456Z",
      updated_at: "2026-11-02T10:00:00.654321Z",
    });
    const live = batch.circle_members.find((m) => m["member_account_id"] === acct.C);
    expect(live).toMatchObject({ source_circle_id: circle.X, status: "invited", invited_by_account_id: null, expires_at: "2026-12-22T09:00:00.000002Z" });
    const deleted = batch.consent_log.find((r) => r["source_consent_id"] === consent.deletedCircle);
    expect(deleted).toMatchObject({ source_circle_id: circle.gone, circle_deleted: true, actor_account_id: acct.A, subject_account_id: acct.C });
    expect(batch.endorsements).toEqual([
      {
        endorser_account_id: acct.A,
        subject_account_id: acct.B,
        endorser_consented_at: "2026-12-01T00:00:00.000100Z",
        subject_consented_at: "2026-12-01T12:00:00.000300Z",
        endorser_revoked_at: null,
        subject_revoked_at: null,
        updated_at: "2026-12-02T00:00:00.000200Z",
      },
    ]);
  });

  it("checksums are canonical and reproducible; keys carry Trust ids and CORE circle/consent ids only", async () => {
    const one = await exportTrustNetwork(client, { asOf: AS_OF });
    const two = await exportTrustNetwork(client, { asOf: AS_OF });
    expect(two.batch.export_id).not.toBe(one.batch.export_id);
    expect(two.batch.checksums).toEqual(one.batch.checksums);
    for (const t of Object.keys(one.batch.checksums) as BatchTable[]) {
      const rows = one.batch[t];
      expect(tableChecksum(t, [...rows].reverse())).toBe(one.batch.checksums[t]);
      for (const r of rows) {
        expect(JSON.parse(canonicalLine(t, r))).toHaveLength(Object.keys(r).length);
        for (const part of sourceRowKey(t, r).split(":")) expect(Object.values(ident)).not.toContain(part);
      }
    }
  });

  it("only reads: one read-only snapshot transaction with row security off, and the source snapshot is unchanged afterwards", async () => {
    statements.length = 0;
    const { coreReport } = await exportTrustNetwork(recording(), { asOf: AS_OF });
    expect(statements[0]).toBe("begin isolation level repeatable read read only");
    expect(statements[1]).toBe("set local row_security = off");
    for (const s of statements.slice(2)) expect(s.trim()).toMatch(/^(select|commit)\b/);
    expect((await verifySourceUnchanged(client, coreReport)).unchanged).toBe(true);

    // The snapshot is a real detector: one changed timestamp is caught.
    await client.query(`update trust_relationship set updated_at = updated_at + interval '1 microsecond' where owner_identity_id = $1 and counterpart_identity_id = $2`, [ident.A, ident.B]);
    const after = await verifySourceUnchanged(client, coreReport);
    expect(after).toMatchObject({ unchanged: false, differences: ["trust_relationship"] });
    await client.query(`update trust_relationship set updated_at = updated_at - interval '1 microsecond' where owner_identity_id = $1 and counterpart_identity_id = $2`, [ident.A, ident.B]);
    expect((await verifySourceUnchanged(client, coreReport)).unchanged).toBe(true);
  });

  it("the CLI writes the batch and the CORE-internal report, verifies the source, and refuses a non-loopback host", async () => {
    const dir = mkdtempSync(join(tmpdir(), "trust-export-"));
    try {
      const batch = join(dir, "batch.json");
      const report = join(dir, "report.json");
      const env = { ...process.env, DATABASE_URL };
      const out = await run(process.execPath, ["scripts/trust-network-export.mjs", "export", "--batch", batch, "--report", report, "--as-of", AS_OF], { cwd: ROOT, env });
      const summary = JSON.parse(out.stdout) as { exported: Record<string, number>; batch_sha256: string };
      expect(summary.exported).toEqual({ relationships: 2, circles: 2, circle_members: 2, consent_log: 3, endorsements: 1 });
      const r = JSON.parse(readFileSync(report, "utf8")) as { core_internal: boolean; batch_sha256: string };
      expect(r.core_internal).toBe(true);
      expect(r.batch_sha256).toBe(summary.batch_sha256);
      for (const v of Object.values(ident)) expect(readFileSync(batch, "utf8")).not.toContain(v);
      const verified = await run(process.execPath, ["scripts/trust-network-export.mjs", "verify-source", "--report", report], { cwd: ROOT, env });
      expect(JSON.parse(verified.stdout)).toEqual({ unchanged: true, differences: [] });

      const remote = new URL(DATABASE_URL!);
      remote.hostname = "db.example.invalid";
      await expect(
        run(process.execPath, ["scripts/trust-network-export.mjs", "export", "--batch", batch, "--report", report], { cwd: ROOT, env: { ...env, DATABASE_URL: remote.toString() } }),
      ).rejects.toMatchObject({ code: 2 });

      // The same refusal when only the query string points elsewhere: pg connects to ?host=.
      const sneaky = `${DATABASE_URL}${DATABASE_URL!.includes("?") ? "&" : "?"}host=db.prod.example.invalid`;
      await expect(
        run(process.execPath, ["scripts/trust-network-export.mjs", "export", "--batch", batch, "--report", report], { cwd: ROOT, env: { ...env, DATABASE_URL: sneaky } }),
      ).rejects.toMatchObject({ code: 2, stderr: expect.stringContaining("db.prod.example.invalid") });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("row security (0035): a NOBYPASSRLS role with SELECT fails loudly instead of exporting an empty batch", async () => {
    // Migration 0035's transitional policy admits only wasla_core_app, so any other role without
    // BYPASSRLS reads zero rows with no error. That is the hazard: shown first, then refused.
    const role = `tne_rls_${randomUUID().replace(/-/g, "").slice(0, 12)}`;
    const tables = ["trust_relationship", "trust_circle", "trust_circle_member", "trust_consent_log", "trust_endorsement", "account_link"];
    await client.query(`create role ${role} nologin nosuperuser nobypassrls`);
    try {
      await client.query(`grant usage on schema public to ${role}`);
      await client.query(`grant select on ${tables.join(", ")} to ${role}`);
      const asSuperuser = (await client.query(`select count(*)::int as n from trust_relationship`)).rows[0].n as number;
      expect(asSuperuser).toBeGreaterThan(0);

      await client.query(`set role ${role}`);
      try {
        const asRole = (await client.query(`select count(*)::int as n from trust_relationship`)).rows[0].n as number;
        expect(asRole).toBe(0); // the silent filter the exporter must not trust
        await expect(exportTrustNetwork(client, { asOf: AS_OF })).rejects.toThrow(/query would be affected by row-level security policy/);
        await expect(exportTrustNetwork(client, { asOf: AS_OF, allowEmpty: true })).rejects.toThrow(/query would be affected by row-level security policy/);
      } finally {
        await client.query("reset role");
      }
      // verify-source runs the same snapshot and fails the same way (not "unchanged: true").
      const { coreReport } = await exportTrustNetwork(client, { asOf: AS_OF });
      await client.query(`set role ${role}`);
      try {
        await expect(verifySourceUnchanged(client, coreReport)).rejects.toThrow(/query would be affected by row-level security policy/);
      } finally {
        await client.query("reset role");
      }

      // The CLI, connected as that role (`-c role=…`), exits non-zero with the same message.
      const dir = mkdtempSync(join(tmpdir(), "trust-export-rls-"));
      try {
        const sep = DATABASE_URL!.includes("?") ? "&" : "?";
        const asRoleUrl = `${DATABASE_URL}${sep}options=${encodeURIComponent(`-c role=${role}`)}`;
        const args = ["scripts/trust-network-export.mjs", "export", "--batch", join(dir, "b.json"), "--report", join(dir, "r.json"), "--as-of", AS_OF];
        await expect(run(process.execPath, args, { cwd: ROOT, env: { ...process.env, DATABASE_URL: asRoleUrl } })).rejects.toMatchObject({
          code: 1,
          stderr: expect.stringContaining("query would be affected by row-level security policy"),
        });
        writeFileSync(join(dir, "r.json"), JSON.stringify(coreReport));
        await expect(
          run(process.execPath, ["scripts/trust-network-export.mjs", "verify-source", "--report", join(dir, "r.json")], { cwd: ROOT, env: { ...process.env, DATABASE_URL: asRoleUrl } }),
        ).rejects.toMatchObject({ code: 1, stderr: expect.stringContaining("query would be affected by row-level security policy") });
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    } finally {
      await client.query(`drop owned by ${role}`);
      await client.query(`drop role ${role}`);
    }
  });

  // Last in this block: it empties the five trust_* tables the cases above read.
  it("refuses an export in which every table is empty unless --allow-empty", async () => {
    await client.query(`truncate trust_consent_log, trust_endorsement, trust_circle_member, trust_circle, trust_relationship`);
    await expect(exportTrustNetwork(client, { asOf: AS_OF })).rejects.toThrow(/every table exported zero rows/);
    const allowed = await exportTrustNetwork(client, { asOf: AS_OF, allowEmpty: true });
    expect(Object.values(allowed.batch.counts)).toEqual([0, 0, 0, 0, 0]);

    const dir = mkdtempSync(join(tmpdir(), "trust-export-empty-"));
    try {
      const args = ["scripts/trust-network-export.mjs", "export", "--batch", join(dir, "b.json"), "--report", join(dir, "r.json"), "--as-of", AS_OF];
      const env = { ...process.env, DATABASE_URL };
      await expect(run(process.execPath, args, { cwd: ROOT, env })).rejects.toMatchObject({ code: 1, stderr: expect.stringContaining("--allow-empty") });
      expect(existsSync(join(dir, "b.json"))).toBe(false);
      const ok = await run(process.execPath, [...args, "--allow-empty"], { cwd: ROOT, env });
      expect(JSON.parse(ok.stdout).exported).toEqual({ relationships: 0, circles: 0, circle_members: 0, consent_log: 0, endorsements: 0 });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("trust-network export host guard", () => {
  it("accepts loopback only unless told otherwise", () => {
    expect(() => assertDisposableHost("postgres://u:p@127.0.0.1:5432/x")).not.toThrow();
    expect(() => assertDisposableHost("postgres://u:p@localhost/x")).not.toThrow();
    expect(() => assertDisposableHost("postgres://u:p@prod.example.invalid/x")).toThrow(/non-loopback/);
    expect(() => assertDisposableHost("postgres://u:p@prod.example.invalid/x", { allowNonLoopback: true })).not.toThrow();
  });

  it("reads the host the way pg connects: ?host=, ?hostaddr=, host lists and unix sockets are refused", () => {
    // pg's own parser: ?host= overrides the authority, so the connection goes to prod.
    expect(connectionTargets("postgres://u:p@127.0.0.1:5432/core?host=db.prod.example.com").hosts).toEqual(["db.prod.example.com"]);
    expect(() => assertDisposableHost("postgres://u:p@127.0.0.1:5432/core?host=db.prod.example.com")).toThrow("non-loopback database host 'db.prod.example.com'");
    expect(() => assertDisposableHost("postgres://u:p@127.0.0.1:5432/core?hostaddr=10.0.0.5")).toThrow("non-loopback database hostaddr '10.0.0.5'");
    expect(() => assertDisposableHost("postgres://u:p@127.0.0.1:5432/core?hostaddr=127.0.0.1,10.0.0.5")).toThrow("hostaddr '10.0.0.5'");
    expect(() => assertDisposableHost("postgres://u:p@127.0.0.1,db.prod.example.com:5432/core")).toThrow("non-loopback database host 'db.prod.example.com'");
    expect(() => assertDisposableHost("postgres://u:p@localhost:5432/core?host=127.0.0.1,db.prod.example.com")).toThrow("db.prod.example.com");
    expect(() => assertDisposableHost("postgres://u:p@%2Fvar%2Frun%2Fpostgresql/core")).toThrow(/unix-socket/);
    expect(() => assertDisposableHost("postgres://u:p@localhost/core?host=/cloudsql/proj:region:db")).toThrow(/unix-socket/);
    expect(() => assertDisposableHost("socket:/var/run/postgresql?db=core")).toThrow(/unix-socket/);
    expect(() => assertDisposableHost("postgres://u:p@[::1]:5432/core")).not.toThrow();
    expect(() => assertDisposableHost("postgres://u:p@127.0.0.1:5432/core?hostaddr=127.0.0.1")).not.toThrow();
    expect(() => assertDisposableHost("postgres://u:p@127.0.0.1:5432/core?host=db.prod.example.com", { allowNonLoopback: true })).not.toThrow();
  });

  it("an empty URL host falls back to PGHOST / PGHOSTADDR, and those are checked too", () => {
    const saved = { PGHOST: process.env["PGHOST"], PGHOSTADDR: process.env["PGHOSTADDR"] };
    try {
      process.env["PGHOST"] = "db.prod.example.com";
      expect(() => assertDisposableHost("postgres:///core")).toThrow("db.prod.example.com");
      process.env["PGHOST"] = "127.0.0.1";
      expect(() => assertDisposableHost("postgres:///core")).not.toThrow();
      process.env["PGHOSTADDR"] = "10.0.0.5";
      expect(() => assertDisposableHost("postgres://u:p@127.0.0.1/core")).toThrow("hostaddr '10.0.0.5'");
    } finally {
      for (const [k, v] of Object.entries(saved)) {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      }
    }
  });
});
