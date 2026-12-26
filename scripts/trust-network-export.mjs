#!/usr/bin/env node
/**
 * Exports CORE's frozen trust network for WASLA Trust's importer (migration plan step 4).
 *
 *   DATABASE_URL=postgres://…@127.0.0.1:5432/<disposable copy> \
 *     node scripts/trust-network-export.mjs export --batch <batch.json> --report <core-report.json> [--as-of <iso>] [--allow-empty]
 *   DATABASE_URL=… node scripts/trust-network-export.mjs verify-source --report <core-report.json>
 *
 * `export` writes two files: the batch (Trust account ids only; handed to Trust's
 * `ops:trust-network-import`) and the CORE-internal report (frozen rows by CORE key, counts,
 * and the source snapshot checksum). `verify-source` recomputes the snapshot and exits 1 if
 * any of the five tables or `account_link` changed since the export.
 *
 * Read-only by construction (one `REPEATABLE READ READ ONLY` transaction, `row_security = off`
 * so a role that RLS would silently filter fails instead). Refuses an export with zero rows in
 * every table unless `--allow-empty` (exit 1). Refuses any non-loopback database host — read
 * after pg's own parsing, so `?host=`, `hostaddr`, host lists and unix sockets count — unless
 * `--allow-non-loopback` is given (exit 2): step 4 is a trial on a disposable copy, and running
 * against a shared database is an owner decision (step 5).
 * Logic: scripts/lib/trust-network-export.mjs. Tests: tests/trust-network-export.test.ts.
 */
import { readFileSync, writeFileSync } from "node:fs";
import pg from "pg";
import { assertDisposableHost, exportTrustNetwork, verifySourceUnchanged } from "./lib/trust-network-export.mjs";

function arg(name) {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
}

const command = process.argv[2];
const url = process.env.DATABASE_URL;
if (!url || !["export", "verify-source"].includes(command)) {
  process.stderr.write("usage: DATABASE_URL=… trust-network-export.mjs export --batch <file> --report <file> [--as-of <iso>] [--allow-empty] | verify-source --report <file>\n");
  process.exit(2);
}
try {
  assertDisposableHost(url, { allowNonLoopback: process.argv.includes("--allow-non-loopback") });
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exit(2);
}

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  if (command === "export") {
    const batchPath = arg("--batch");
    const reportPath = arg("--report");
    if (!batchPath || !reportPath) throw new Error("--batch and --report are required");
    const { batchText, batchSha256, coreReport } = await exportTrustNetwork(client, { asOf: arg("--as-of"), allowEmpty: process.argv.includes("--allow-empty") });
    writeFileSync(batchPath, batchText, { mode: 0o600 });
    writeFileSync(reportPath, `${JSON.stringify(coreReport, null, 1)}\n`, { mode: 0o600 });
    const exported = Object.fromEntries(Object.entries(coreReport.counts).map(([t, c]) => [t, c.exported]));
    process.stdout.write(`${JSON.stringify({ batch_sha256: batchSha256, export_id: coreReport.export_id, exported })}\n`);
  } else {
    const reportPath = arg("--report");
    if (!reportPath) throw new Error("--report is required");
    const report = JSON.parse(readFileSync(reportPath, "utf8"));
    const result = await verifySourceUnchanged(client, report);
    process.stdout.write(`${JSON.stringify({ unchanged: result.unchanged, differences: result.differences })}\n`);
    if (!result.unchanged) process.exitCode = 1;
  }
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
} finally {
  await client.end();
}
