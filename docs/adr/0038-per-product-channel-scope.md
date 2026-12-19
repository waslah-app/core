# ADR 0038 — No automatic linking between products: channel links are scoped per product

**Status:** accepted (owner decision D-01, 2026-12-19); implemented in CORE
**Date:** 2026-12-19
**Deciders:** owner · identity-access
**Resolves:** the open note of 2026-12-19 in ADR 0027 ("same-channel resolution and §6.2")
**Touches:** ADR 0027 (Decision 5), ADR 0035 (account-link basis erasure), ADR 0037, migration 0038
**Record:** [`docs/governance/OWNER_DECISIONS_2026-12-19.md`](../governance/OWNER_DECISIONS_2026-12-19.md) (D-01, D-03)

## Context

ADR 0037 removed the legacy bridge. ADR 0027's note listed two exact-identifier
mechanisms that still joined one person across products: `registerIdentity`
resolve-or-create on `(channel_type, external_id)`, and `linkAccount` reusing the
identity that already held the same verified channel. Owner decision D-01
forbids automatic linking between WASLA products "by name, phone, email or any
other clue". That covers an exact verified phone too.

## Decision

1. `identity_link` gets `system` (`wasla-core`, `wasla-market`, `wasla-move`,
   `wasla-trust`; check `identity_link_system_check`). The unique key becomes
   `UNIQUE (system, channel_type, external_id)`
   (`identity_link_system_channel_key`). Existing rows take `wasla-core`. They are
   not rewritten or deleted (D-01: historical values are not deleted).
2. `POST /v1/identities` is anonymous and carries no product, so it resolves and
   creates only in the `wasla-core` scope. That is unchanged for its callers.
3. `POST /v1/account-links` resolves the channel only in the calling product's
   scope. If none exists, it creates a new identity there. Product A's verified
   phone never yields product B's identity.
4. History: a `wasla-core` link from before 0038 is still followed by a product
   only if that product **already** has an account link on that identity (its
   own earlier link). It is never followed to join a new product.
5. Erasure (ADR 0035) settles only channel links of the identities the erased
   account rested on, in its own scope or `wasla-core`, plus links an earlier
   erasure already marked. Finding another identity's link by the same value
   would itself be matching by value. A product-scoped link is retained only by
   that product's own live links.
6. Advisory lock keys stay global (`channel:<type>:<external_id>`), as in
   `ACCOUNT-LINK-CONCURRENCY.md`. The lock is coarser than the key, which is
   safe, so no lock-order change.

## Not decided here (left open per D-01)

- Linking with explicit consent or manual linking: D-01 says not to presume
  them cancelled. Their fate goes back to the ADRs and approved contracts. No
  such path exists in CORE today, and this ADR adds none.
- Whether historical shared `wasla-core` links (one identity used by two
  products' account links before 0038) should be separated is an owner call.
  Separating them would rewrite history, so they stay as they are.
- The session/membership issuer is still open.

## Evidence

- `db/migrations/0038_identity_link_system_scope.sql` (+ `.down.sql`, which
  refuses when one value exists in two scopes).
- `tests/legacy-identity-removed.test.ts`: "no automatic linking between
  products … D-01, ADR 0038" (memory + PostgreSQL).
- `tests/account-links.test.ts`, `tests/account-link-race.test.ts`, and
  `tests/account-link-erasure.test.ts`. The shared-channel retention cases are
  built as pre-0038 history through `historicalShared`.
- Parity: `tests/column-parity.test.ts`, `uniqueness-parity`, `check-parity`,
  `runtime-table-parity`.
