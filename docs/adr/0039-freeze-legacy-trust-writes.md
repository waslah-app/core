# ADR 0039 — Legacy trust writes are frozen: `POST /v1/trust/commands` answers `410 TRUST_MOVED`

**Status:** accepted (owner directive 2026-12-23 §3); implemented in CORE
**Date:** 2026-12-23
**Deciders:** owner · trust (legacy module in CORE)
**Issue:** [waslah-app/core#185](https://github.com/waslah-app/core/issues/185)
**Touches:** ADR 0028 (ecosystem ownership: the trust network belongs to WASLA Trust), ADR 0037 (the `retired` route for owner-decided removals), `docs/governance/CONTRACT_REGISTRY.md` §5
**Record:** [`docs/governance/OWNER_DECISIONS_2026-12-23.md`](../governance/OWNER_DECISIONS_2026-12-23.md)

## Context

ADR 0028 settled that the trust network (relationships, endorsements, circles,
consent log) belongs to WASLA Trust, and that CORE's `src/modules/trust` and its
tables "stay (no destructive migration), are marked legacy, and get no new
writers". The HTTP write route `POST /v1/trust/commands` still accepted every
command, so CORE was in practice still a second writer of the network. The
owner directive of 2026-12-23 (§3) approved closing it: the route answers `410
TRUST_MOVED`, no historical data is deleted, no destructive migration runs,
contracts, tests and consumers are updated, and the read routes stay until a
transition plan is approved. Trust ownership itself is settled and is not
reopened here.

## Decision

1. `POST /v1/trust/commands` stays registered and answers **`410`** to every
   authenticated call, whatever the body says, with
   `{code: "TRUST_MOVED", message, owner: "wasla-trust", decision: "ADR 0039",
   retryable: false, correlation_id}`. No command is parsed and `TrustService`
   is not called, so nothing is written and no audit or consent row appears.
2. Authentication still comes first: no credential is `401`, as on every route.
   There is no entitlement check after it — a `403` would tell an unentitled
   caller that the route works for someone else.
3. The body has its **own schema** (`TrustMoved`, response `TrustMoved`),
   documented on this operation only. Adding `gone` or `TRUST_MOVED` to the
   shared `Error.code` enum was measured and rejected: every operation
   references `Error`, so C1 reported an enum change on all published
   operations — a breaking change for every consumer to describe one route.
4. The route's retry declaration changes from `keyed` to `natural`: a route
   that writes nothing returns the same answer every time, and requiring an
   `Idempotency-Key` would answer a client without one `400` instead of
   telling it where the capability moved.
5. Contract: the `200` (command result) and `409` (key reuse) responses and
   the `Idempotency-Key` parameter are removed from the operation and recorded
   in `contracts/registry.json` → `retired` (kinds `response` and
   `parameter`, added for this case; see CONTRACT_REGISTRY §5). `410` is added.
   The operation itself is not retired: it is still published and still
   answers.
6. **Kept:** the read routes `GET /v1/trust/people/{wasla_code}`,
   `GET /v1/trust/overview`, `GET /v1/trust/circles/{circle_id}`; the trust
   tables and all their rows; `TrustService` and its command vocabulary (the
   reads and the history depend on them). No migration.

## Consequences

- No consumer calls the route (registry `parties: []`; checked across the four
  consumer repositories on 2026-12-23: only documentation and Move Pro's
  vendored copy of `core-v1.yaml` name it). Move Pro re-vendors the contract
  from the merge commit; until then a `vendored` waiver (≤ 30 days) covers the
  copy, accepted only because the three `retired` entries match every breaking
  finding.
- The response gate (`tests/http-response-declaration.test.ts`) now admits an
  operation with no `2xx` only through the explicit list in
  `tests/support/frozen.ts`, and the refusal gates check the `410` against
  `TrustMoved`, not `Error`.
- **Not done here (separate decisions):** retiring the read routes, moving or
  deleting historical rows, and Trust-side import. They wait for an approved
  transition plan (`trust/docs/migration/TRUST_OWNERSHIP_MIGRATION.md`).
- Readiness: Engineering Complete only once merged with green checks. Not
  deployed; no production environment was touched.
