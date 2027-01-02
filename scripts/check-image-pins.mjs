#!/usr/bin/env node
/**
 * Image pin gate for what the host bundle runs.
 *
 * A tag (`postgres:17`, `caddy:2`, `node:26-bookworm-slim`) is a pointer the
 * registry can move: the image a host pulls tomorrow is not the one CI ran
 * today. Every third-party image in `deploy/compose.yaml` and every `FROM` in
 * `Dockerfile` must name a full `@sha256:<64 hex>` digest. The tag may stay
 * in front of the digest for the reader; the digest is what is pulled.
 *
 * Exempt, and only these: a `FROM <stage>` that names an earlier build stage
 * of the same Dockerfile, and the image CORE builds itself (`${CORE_IMAGE…}`).
 *
 *   node scripts/check-image-pins.mjs [--self-test] [file…]
 *
 * DEP-212-01: CI pulls the Dockerfile's base image from mirror.gcr.io by digest
 * (Docker Hub refuses runners). A mirror digest that differs from the
 * Dockerfile `FROM` digest means CI built from Docker Hub and the mirror path
 * was never tested, so `mirrorProblems` fails when any
 * `mirror.gcr.io/library/<image>@sha256:<d>` in `.github/workflows/ci.yml` has
 * no pin `<image>[:tag]@sha256:<d>` in a `Dockerfile` `FROM` or a
 * `deploy/compose.yaml` `image:` (the CI service containers mirror those), or
 * when ci.yml has none.
 *
 * Standard library only. An `image:` or `FROM` line the parser cannot read is a
 * problem, never a pass.
 */
import { readFileSync } from "node:fs";

const DIGEST = /@sha256:[0-9a-f]{64}$/;
const SELF_BUILT = /^\$\{CORE_IMAGE(:-[^}]*)?\}$/;

export function composeProblems(text, file = "compose") {
  const problems = [];
  text.split("\n").forEach((raw, i) => {
    const line = raw.replace(/\s+#.*$/, "");
    const m = line.match(/^\s+image:\s*(.*)$/);
    if (!m) return;
    const ref = m[1].trim().replace(/^["']|["']$/g, "");
    if (!ref) problems.push(`${file}:${i + 1}: empty image`);
    else if (SELF_BUILT.test(ref)) return;
    else if (!DIGEST.test(ref)) problems.push(`${file}:${i + 1}: ${ref} is not pinned by @sha256 digest`);
  });
  return problems;
}

export function dockerfileProblems(text, file = "Dockerfile") {
  const problems = [];
  const stages = new Set();
  text.split("\n").forEach((raw, i) => {
    const m = raw.match(/^\s*FROM\s+(?:--platform=\S+\s+)?(\S+)(?:\s+AS\s+(\S+))?\s*$/i);
    if (!/^\s*FROM\s/i.test(raw)) return;
    if (!m) {
      problems.push(`${file}:${i + 1}: unreadable FROM line`);
      return;
    }
    const [, ref, alias] = m;
    if (!stages.has(ref.toLowerCase()) && !DIGEST.test(ref)) {
      problems.push(`${file}:${i + 1}: ${ref} is not pinned by @sha256 digest`);
    }
    if (alias) stages.add(alias.toLowerCase());
  });
  return problems;
}

export function mirrorProblems(ciText, pinnedText, file = ".github/workflows/ci.yml") {
  const problems = [];
  const from = new Map();
  for (const raw of pinnedText.split("\n")) {
    const m = raw.match(/^\s*(?:FROM\s+(?:--platform=\S+\s+)?|image:\s*["']?)([^\s:@"']+)(?::[^\s@"']+)?@sha256:([0-9a-f]{64})\b/i);
    if (m) (from.get(m[1]) ?? from.set(m[1], new Set()).get(m[1])).add(m[2]);
  }
  let seen = 0;
  ciText.split("\n").forEach((raw, i) => {
    for (const m of raw.matchAll(/mirror\.gcr\.io\/library\/([^\s:@"']+)(?::[^\s@"']+)?@sha256:([0-9a-f]+)/g)) {
      seen++;
      const [, image, digest] = m;
      if (!from.has(image)) problems.push(`${file}:${i + 1}: mirror ${image} has no pinned ${image} in Dockerfile or compose`);
      else if (!from.get(image).has(digest)) problems.push(`${file}:${i + 1}: mirror ${image}@sha256:${digest.slice(0, 8)}… differs from the pinned ${image} (${[...from.get(image)].map((d) => d.slice(0, 8)).join(", ")}…)`);
    }
  });
  if (!seen) problems.push(`${file}: no mirror.gcr.io/library/<image>@sha256 pull found (expected the Docker Hub mirror step)`);
  return problems;
}

function check(file) {
  const text = readFileSync(file, "utf8");
  return /(^|\/)Dockerfile[^/]*$/.test(file) ? dockerfileProblems(text, file) : composeProblems(text, file);
}

function selfTest() {
  const D = "@sha256:" + "a".repeat(64);
  const E = "@sha256:" + "b".repeat(64);
  const cases = [
    ["compose tag only", composeProblems("services:\n  db:\n    image: postgres:17\n").length, 1],
    ["compose quoted tag", composeProblems('services:\n  db:\n    image: "caddy:2"\n').length, 1],
    ["compose short digest", composeProblems("    image: postgres:17@sha256:abc\n").length, 1],
    ["compose pinned", composeProblems(`    image: postgres:17${D}\n`).length, 0],
    ["compose self-built", composeProblems("    image: ${CORE_IMAGE:-wasla-core:local}\n").length, 0],
    ["compose empty", composeProblems("    image:\n").length, 1],
    ["FROM tag", dockerfileProblems("FROM node:26-bookworm-slim\n").length, 1],
    ["FROM pinned + stage", dockerfileProblems(`FROM node:26${D} AS build\nFROM build\n`).length, 0],
    ["FROM unknown stage", dockerfileProblems(`FROM node:26${D} AS build\nFROM builder\n`).length, 1],
    ["FROM platform pinned", dockerfileProblems(`FROM --platform=linux/amd64 node:26${D}\n`).length, 0],
    ["mirror = FROM", mirrorProblems(`ref=mirror.gcr.io/library/node${D}\n`, `FROM node:26-slim${D} AS b\nFROM node:26-slim${D}\n`).length, 0],
    ["mirror != FROM", mirrorProblems(`ref=mirror.gcr.io/library/node${E}\n`, `FROM node:26-slim${D}\n`).length, 1],
    ["mirror image not in Dockerfile", mirrorProblems(`ref=mirror.gcr.io/library/caddy${D}\n`, `FROM node:26-slim${D}\n`).length, 1],
    ["mirror = compose image", mirrorProblems(`image: "mirror.gcr.io/library/postgres:17${D}"\n`, `    image: postgres:17${D}\n`).length, 0],
    ["mirror != compose image", mirrorProblems(`image: "mirror.gcr.io/library/postgres:17${E}"\n`, `    image: postgres:17${D}\n`).length, 1],
    ["no mirror pull", mirrorProblems("run: docker build .\n", `FROM node:26-slim${D}\n`).length, 1],
  ];
  let bad = 0;
  for (const [name, got, want] of cases) {
    if (got !== want) {
      console.error(`self-test: ${name}: ${got} problem(s), expected ${want}`);
      bad++;
    }
  }
  if (bad) process.exit(1);
  console.log(`self-test: ${cases.length} cases`);
}

const args = process.argv.slice(2);
if (args[0] === "--self-test") {
  selfTest();
  args.shift();
}
const files = args.length ? args : ["deploy/compose.yaml", "Dockerfile"];
const problems = files.flatMap(check);
if (!args.length) problems.push(...mirrorProblems(readFileSync(".github/workflows/ci.yml", "utf8"), readFileSync("Dockerfile", "utf8") + "\n" + readFileSync("deploy/compose.yaml", "utf8")));
if (problems.length) {
  for (const p of problems) console.error(p);
  console.error(`image pins: ${problems.length} problem(s)`);
  process.exit(1);
}
console.log(`image pins: ${files.join(", ")} — every image pinned by digest`);
