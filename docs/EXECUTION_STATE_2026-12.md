# WASLA Core — execution state (owner master directive, December 2026)

Resume document: another agent must be able to continue from here alone.
Owner directive summary: `DIRECTIVE.md` held by the orchestrator (owner message
2026-12-12). Labels: VERIFIED / PARTIALLY VERIFIED / NOT VERIFIED / BLOCKED / FAILED.


## Status notice (2026-12-24) — handover re-measurement

Core `main` is now `823635139f45238f7237b9514939077a60de291d` (merge of core#195, measured 2026-12-24); later the
same day `246463ea7c5ba1a17ac0b70e62c4537ecde2558c` (merge of core#192, see audit §9).
The 2026-12-21 notice below still applies. A fresh, independent handover audit of all five repositories
(heads, PRs, branches, rulesets, secret scan, owner decisions in code) is in
`docs/governance/HANDOVER_AUDIT_2026-12-24.md`. Open in Core at that time: core#192 (CI, updated to main,
awaiting a new Code Owner review) and core#191 (Market pin, must follow #192).

## Status notice (2026-12-21) — this document is a historical snapshot

Written 2026-12-12 at `main = d067d84`; Core `main` is now `4bfc534c59188fb428fb5c62b1b069f1b5579adb`
(measured 2026-12-21). The owner decisions of 2026-12-19 (`docs/governance/OWNER_DECISIONS_2026-12-19.md`,
ADR 0037, ADR 0038) **override** the plan below wherever they conflict:

- Products are independent: Core owns contracts and events only. No shared databases, no automatic
  identity linking between products (D-01, ADR 0038), no revival of the legacy identity bridge or of
  `legacy_id` / `source_system` linking (ADR 0037).
- Therefore **Wave 2 (account-link human review queue), Track G "Next" (real-Core fixture for
  account-link consumers) and the "Commitments to other agents" about `review_case_id` are superseded
  and must not be built.** The wave table and commitments are kept only as history.
- Telegram is one integration channel, not the foundation of the system.
- Render and the old Supabase project are out of plan; no production deploy or production write without
  explicit owner approval.

Not re-measured here (NOT VERIFIED): the state of Waves 1 and 3–8, and the test counts in the Baseline
section. Read `ROADMAP.md` and `docs/governance/OWNER_DECISIONS_2026-12-19.md` for the current state.

## Baseline (measured 2026-12-12)

- `main` = `d067d84`. No open PRs; 110 PRs in history.
- Local `npm test` on Node 26.15 + PostgreSQL 18 (`DATABASE_URL` set):
  suite 80 files, **1720 passed / 3 skipped**; cluster 1 passed. VERIFIED (local).
- Gates every PR must pass: `doc-gate` (+ `doc-gate-selftest`, `doc-gate-integrity`),
  CI `Verify without a database`, `Verify against PostgreSQL`, consumer
  compatibility (Market core-e2e), contract registry (five repositories), roadmap
  freshness on push, migration check, test partition, action pins, secret scan.
  Implementation changes must update `ROADMAP.md` and a ledger file.

## Waves

| Wave | Scope | State |
|---|---|---|
| 1 | Ownership matrix ADR 0028, finance books ADR 0029, versioning ADR 0030; README / ECOSYSTEM_OWNERSHIP / data-ownership reconciled with owner decisions; naming; legacy identifiers register; secret scan; branch triage log | in PR (docs/ownership-matrix-finance-books) |
| 2 | Account-link human review queue (conflict → review case, approver, history, re-review, unlink), 409 carries `review_case_id` | next |
| 3 | Geography registry for all Saudi Arabia (13 regions, cities, timezone, currency) + GCC inactive; additive `location` in `market.order.created` v1 and `core.fulfillment.created` v1; contract compat test | planned |
| 4 | Finance engine: books, accounts, balanced immutable journals (bigint minor units), reversals, idempotency, hash chain, policies (commission/fees/discounts/tax/plans) non-production, invoices, settlements, refunds, reconciliation, reports | planned |
| 5 | Payment layer: provider interface, Tap + Moyasar adapters (ported from Move Pro `packages/infrastructure/financial/*`), state machine, webhook verify/dedupe/out-of-order, provider status verification, recorded fixtures | planned |
| 6 | Reputation: central policy `GET /v1/policies/reputation` (72h), optional `transaction_reference` / `transaction_completed_at` in `market.review.rated` v1 | planned |
| 7 | Ecosystem hosting stack (compose for all repos' services), backup/DR multi-site design, scripts, local restore test, RPO/RTO | planned |
| 8 | Delete the 43 superseded remote branches per `docs/governance/BRANCH_LOG-2026-12.md` | after wave 1 merges |

## Track G — account-link race (2026-12-12)

- `[201, 409]` on two identical concurrent links: reproduced on PostgreSQL 18.7,
  root cause proved (decision across two autocommit snapshots), fixed with
  transaction-scoped advisory locks on the account and channel keys. VERIFIED
  locally; evidence `docs/governance/ACCOUNT-LINK-CONCURRENCY.md`.
- Review 2026-12-13 (PR #118): checked-out client crash on backend death fixed
  in `PgTransactionBoundary`; stepped tests now prove the lock blocked; memory
  backend parity tests; cancel/kill/injected-failure tests; stability record
  measured (2 × 250 iterations, 0 failures; luck-based test 50/50).
- Next: Core-owned real Core + PostgreSQL fixture for account-link consumers
  (Move Pro, Trust) and a Core CI job running it.

## Commitments made to other agents (shapes announced 2026-12-12)

- Market: policy endpoint shape; additive review fields; `location` object;
  payment intents in the `market` book; Market has no Tap/Moyasar code.
- Move Pro: region codes ISO 3166-2 (SA-01…SA-12, SA-14), `city_code` =
  `<region>-<ASCII_UPPER_SLUG>` with `legacy_codes`; registry file
  `contracts/geography/sa.v1.json`; no local link-decision queue (store Core's
  `review_case_id`); Move Pro's live Tap/Moyasar stays until Core's is proven.
- Trust: Trust owns the trust network (ADR 0028); credential via
  `npm run bootstrap:credential -- --service-name wasla-trust`; will register
  `trust.verification.changed` v1 when Trust sends the schema.

## Secret scan

2026-12-12: full history, all branches, pattern scan (private keys, payment
keys, GitHub/Slack/Google/AWS tokens, Telegram bot tokens, credentialed DB URLs).
No real secret found; only fake fixtures. VERIFIED (pattern scan; no gitleaks
binary on this machine).

## External resources / owner approvals (running list)

- Real Tap and Moyasar merchant accounts per book (Market, Move Pro, Trust) +
  sandbox keys in the secret store → unlocks sandbox-live contract runs and,
  with owner approval, production payments.
- Commission rates, plan prices, fees, tax registration per country → unlocks
  activating production policies.
- Local server + backup site + alternate recovery site hardware/accounts →
  unlocks deployment verification and real off-site restore drills.
