/**
 * CodeQL js/incomplete-sanitization #3/#4: the contract-registry gate builds a
 * RegExp from an event id and escaped only `.`. An id carrying any other regex
 * metacharacter was read as a pattern, so a registry entry naming an event Core
 * does not consume could match real code and pass as "wired".
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const script = join(root, "scripts/check-contract-registry.mjs");

function runWithId(from: string, to: string): string {
  const registry = JSON.parse(readFileSync(join(root, "contracts/registry.json"), "utf8"));
  const entry = registry.contracts.find((e: { id: string }) => e.id === from);
  expect(entry, `fixture event ${from} exists`).toBeTruthy();
  entry.id = to;
  const dir = mkdtempSync(join(tmpdir(), "registry-regex-"));
  const file = join(dir, "registry.json");
  writeFileSync(file, JSON.stringify(registry));
  try {
    return execFileSync(process.execPath, [script, "--registry", file], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } catch (e) {
    const err = e as { stdout: string; stderr: string };
    return `${err.stdout}${err.stderr}`;
  }
}

describe("contract registry gate treats event ids literally", () => {
  it("an id that is only a regex match for real code is not 'wired'", () => {
    // `r?ated` matches the real `"market.review.rated"` as a pattern, never as text.
    const out = runWithId("market.review.rated.v1", "market.review.r?ated.v1");
    expect(out).toMatch(/L4 market\.review\.r\?ated\.v1: wasla-core consumer is "implemented" but normalize\.ts has no rule and app\.ts has no bus\.subscribe/);
  });

  it("an id made of regex metacharacters does not throw", () => {
    const out = runWithId("market.review.rated.v1", "market.review.(rated.v1");
    expect(out).not.toMatch(/Invalid regular expression/);
  });
});
