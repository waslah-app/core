# WASLA — handover forensic audit (2026-12-24)

Written by the incoming execution agent from live GitHub reads on 2026-12-24 (Asia/Riyadh).
Labels: VERIFIED / PARTIALLY VERIFIED / NOT VERIFIED / BLOCKED / FAILED. Nothing here relies on a
previous agent's report; every line was re-read from GitHub or the cloned repositories.
Authenticated account for this audit: `uxxxug` (also the author of core#191/#192/#195), so this agent
cannot supply the independent Code Owner approval any merge requires.

## 1. Heads

| Repository | Head at handover | Head after this audit's merges | Note |
|---|---|---|---|
| core | `63a6c98a` | `82363513` | merge of core#195 (VERIFIED: CI, doc-gate-integrity, contract registry green on `82363513`) |
| market | `4a2c7f1c` | `4a2c7f1c` | unchanged |
| move-pro | `abb4134f` | `abb4134f` | unchanged; move-pro#107 open |
| trust | `92adfdf5` | `92adfdf5` | unchanged |
| tools | `3225f564` | `3225f564` | unchanged |

## 2. Pull requests

| Repo | Open | Merged | Closed unmerged |
|---|---|---|---|
| core | 3 (#191, #192, #196) | 180 | 12 |
| market | 0 | 93 | 25 |
| move-pro | 1 (#107, this audit) | 86 | 19 |
| trust | 0 | 103 | 15 |
| tools | 0 | 43 | 7 |

> Correction 2026-12-24 (review by skyosv10-art): the core count first read "2 (#191, #192)" and left out this PR, #196, which was itself open. It now reads 3. No other value in the table changed.

- core#195 — VERIFIED MERGED as `82363513` with `--match-head-commit 465bf6c3`: open, not draft, CLEAN,
  APPROVED by skyosv10-art on `465bf6c3`, 23/23 checks pass, 0 unresolved threads.
- core#192 — updated to main by merge commit `2adc0aa0` (no force push; ROADMAP ledger conflict resolved
  additively). 23/23 checks pass on `2adc0aa0`. Old approvals stale (ruleset dismisses on push).
  BLOCKED: needs an independent Code Owner approval on `2adc0aa0`.
- core#191 — not touched; it must follow #192 (owner directive §8.1).
- Closed-unmerged PRs whose branches still differ from main (core#141, #146, #152, #168; market#31, #55;
  trust#112; move-pro#19, #50 …) each carry a closing comment naming the superseding PR or the reason
  (owner decision, superseded, tamper demo). VERIFIED by reading the last comment of each.

## 3. Rulesets (read only; nothing changed)

All five repositories: `main` protected against deletion and non-fast-forward, PR required,
1 approval, Code Owner review required, last-push approval required, stale reviews dismissed on push,
thread resolution required, strict required checks, **0 bypass actors**. Required checks:
core 11, market 11, move-pro 10, trust 9, tools 3. CODEOWNERS on every repo:
`* @skyosv10-art @reeveero-tech @uxxxug @xuuux-voox` (market keeps per-path lines with the same four).
VERIFIED.

## 4. Branches with work not on main

Method: for every remote branch ahead of main, map to PRs by head name and head SHA, and compare the
branch's changed paths against main. 100 branches are ahead of main across the five repos; most belong
to MERGED PRs (squash merges, so `git cherry` cannot see them). Branches with **no PR at all**:

| Repo | Branch | Content | Assessment |
|---|---|---|---|
| core | `ci/f07-core-slug-step2` | doc-gate header comment `uxxxug/wasla-core` → `waslah-app/core` | comment only; step 2 of a fingerprinted-workflow change; not lost work of value |
| core | `ops/multi-site-backup-dr-integration` | 601-line "wip" backup pipeline (2026-12-12) | superseded by the multi-site drill and backup kit v2 on main; keep, do not delete |
| market | `fix/clm-0576-attestation-verify-gate` | 18 commits (2026-10-26), mostly ledger merges | stale; needs owner/maintainer triage before any action |
| move-pro | `ci/gate-pins` | gate workflow pin change (2026-12-07) | likely superseded by later pin PRs; NOT VERIFIED |
| trust | `ci/f07c-slug-step2` | CI fetches from `waslah-app/*` slugs | not applied: trust `ci.yml` still fetches `uxxxug/waslah-move` (the archive) — see §6 |
| tools | `probe/kvm-firecracker` | temporary KVM probe, "not for merge" | intentional; keep |

Trust `gate/trust-public-perms-pins1` / `gate/trust-public-perms2` have commits after their PRs (#41, #42)
merged; the intended effect is on main via `d4abf3a` and `0b35963` (`persist-credentials: false`,
no `statuses: read` in `doc-gate.yml`). VERIFIED superseded. **No branch was deleted.**

## 5. Secret scan (gitleaks 8.28.0, all refs, values redacted)

| Repo | Findings | Classification |
|---|---|---|
| core | 5 | test fixtures (`stripe-access-token` pattern in payment tests) |
| market | 65 | test fixtures; 4 Render env snapshots under `docs/12-testing/ci-evidence/2026-10-03…` contain **only 16-hex fingerprints** (134–141 keys, all hashed) — historical evidence |
| move-pro | 61 | test fixtures; `docker-compose.f5-06.yml` and `scripts/measure-tti.ts` hold CI-only test-stack values; `docs/evidence/phase2-unit6…` matches are job IDs |
| trust | 13 | test fixtures (incl. a JWT in a Flutter integration test) |
| tools | 1 | test fixture |

No active operational secret identified. No value was printed, rotated or deleted. PARTIALLY VERIFIED
(pattern scan only; entropy-only secrets outside gitleaks rules are not covered).

## 6. Findings

| # | Finding | State | Action |
|---|---|---|---|
| F-1 | move-pro CI clones `uxxxug/wasla-core` (works only through GitHub's transfer redirect) | FIXED in PR | move-pro#107 |
| F-2 | trust `ci.yml:59` fetches migrations from `uxxxug/waslah-move` — the historical archive | NOT FIXED | read-only fetch at a pinned SHA; replacing it needs a decision on which repository owns those migrations |
| F-3 | doc-gate workflow headers in core/market/move-pro still name `uxxxug/wasla-core` | comment only | fingerprinted files; two-step change, low value |
| F-4 | move-pro scheduled "Production Readiness (declaration gate)" fails daily | VERIFIED intended | gate refuses a Production Ready declaration while PRD-101..104 are open — correct fail-closed behaviour |
| F-5 | `docs/EXECUTION_STATE_2026-12.md` (core) last re-measured at `4bfc534c` (2026-12-21) | stale | dated notice added in this PR |
| F-6 | trust `docs/EXECUTION_STATE_2026-12.md` written at `63717cc` (2026-12-13), W2 shown as planned though it is on main | stale | trust PR to follow |

## 7. Owner decisions checked in code (main)

| Decision | Evidence | State |
|---|---|---|
| MOVE_CORE_ERASURE off unless `=enabled` | move-pro `apps/workers/src/container.ts:1910` | VERIFIED (code) |
| Market partial refunds refused | market `services/marketplace/src/domain/customer-review.ts` `parseReviewPartialRefundPolicy` — only `refuse`, retired env throws | VERIFIED (code) |
| Market review window 72 h | default 72, centrally configurable 1..8760, malformed value fails boot; ADR-078 records "72 h … must stay centrally configurable" | VERIFIED (code matches recorded decision) |
| Live payments refused | core `src/modules/payments/config.ts:61`, `gateway.ts:167/228`; move-pro gateway/worker boot refusal | VERIFIED (code) |
| Tools critical requires VM, fail-closed | tools `src/runner/sandbox.ts:148`, `main.ts:95` | VERIFIED (code); real KVM/Firecracker host NOT VERIFIED |
| market `db-backup.yml` untouched | present on main, not modified by this audit | VERIFIED |

## 8. What this audit did not verify

Production deployment, real backup destinations, real restores, RPO/RTO, provider (SMS/Email/KYC) delivery,
KVM in production, WORM storage: all NOT VERIFIED. No database, Supabase project, Render or CasaOS host
was contacted.

## 9. Addendum (2026-12-24, after the first merges)

| PR | Approved head | Merge commit | main after merge | Check |
|---|---|---|---|---|
| core#192 | `2adc0aa0` (skyosv10-art) | `246463ea` | core `246463ea` | tree equals PR head; 23/23 checks on the head |
| move-pro#107 | `1cfc7d5d` (skyosv10-art) | `28393940` | move-pro `28393940` | tree equals PR head; 14/14 checks on the head |
| trust#120 | `83078429` (skyosv10-art) | `df4d00e2` | trust `df4d00e2` | tree equals PR head; 9/9 checks on the head |

All three were merged with `--match-head-commit`, with 0 unresolved threads and the approval on the merged head.
F-1 is closed by move-pro#107. **F-2: owner decision (2026-12-24)**: `waslah-app/move-pro` is the canonical
source of Move Pro migrations; `uxxxug/waslah-move` is a read-only historical archive and not a CI source.
The Trust CI change follows in its own PR, with a behavioural test. core#191 and this PR were updated to
`246463ea` and need fresh reviews.
