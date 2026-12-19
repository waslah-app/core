# Owner decisions D-01 … D-06 (2026-12-19)

Source: the owner document "WASLA — approved owner decisions and direction to the
reviewer". These are explicit owner decisions. They are **not** recommendations and **not**
merge approvals. Every PR still needs CI and a code-owner review (REVIEW_POLICY.md).
Recorded as written; not widened.

| ID | Decision (summary) | Where it is implemented / tracked |
|---|---|---|
| D-01 | Remove the legacy identity bridge and the reliance on `legacy_id`/`source_system`. No automatic linking between WASLA products by name, phone, email or any other clue. Historical values are not deleted. Consent and manual linking are not presumed cancelled. | CORE ADR 0037 (core#179) and ADR 0038 (per-product channel scope). Consumers: market#91, move-pro#93 (merged `83c6f4ad`), trust#113 (merged `b755fed1`) |
| D-02 | ADR for a Move erasure path through a verified channel. `MOVE_CORE_ERASURE` stays off until it is designed, implemented and tested. No legacy bridge. Retries, duplicates, partial failure and audit are covered without exposing extra identity data. | Move Pro ADR 0344 (move-pro#95), status proposed. Not an authorisation to run erasure or a migration |
| D-03 | No new operational use of `legacy_id`/`source_system`. Client values are not identity evidence (no authn/authz, memberships or automatic linking). Any historical transition is server-side, documented and auditable. | CORE `RETIRED_IDENTITY_COLUMNS`, `tests/legacy-identity-removed.test.ts`; consumer audits recorded in each repository |
| D-04 | Principles for market#60: (a) `delivery:store-order:read` with least scope and an ownership check; (b) moderation belongs to Market, with separate, audited permissions; (c) partial refund up to the remaining amount owed, idempotent and recorded; (d) `delivery` is added to `aud` only if it is an intended consumer; (e) the erasure event, SLA and retention stay open; (f) F1 final approval waits for an independent audit. | Market ADR-078 (market#60). F1 is **not** finally accepted |
| D-05 | market#69 cron `23 */3 * * *` approved, with the timezone documented, enforced in the implementation and tested. Schedule success is not backup success. Provider, location, retention, cost, WORM, keys and RPO/RTO stay open. | market#69 (ADR-066, `validate-db-backup-schedule.py`) |
| D-06 | The local stack becomes a required check only if it is deterministic in CI, free of secrets and external services, tests real integration, and fails reliably on drift. Otherwise it stays non-blocking. | market#85, `docs/12-testing/2026-12-19-d06-local-stack-evaluation.md`. Verdict: non-blocking |

Still open: the #60 erasure event, SLA and retention; owner approval of #75; the
#69 backup infrastructure; the session/membership issuer; the KVM host; WORM;
Merge Queue timing; branches without a PR; anything not in the decisions.
