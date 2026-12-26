# Exporting the trust network to WASLA Trust (migration step 4)

Status: **tested on disposable databases only.** There is no CORE or Trust production
deployment (RISK_REGISTER OPS-1; trust `deploy/README.md`), so nothing here has run against
real data, and nothing here claims that it has.

This is CORE's half of step 4 of
[trust/docs/migration/TRUST_OWNERSHIP_MIGRATION.md](https://github.com/waslah-app/trust/blob/main/docs/migration/TRUST_OWNERSHIP_MIGRATION.md).
Trust's half (the importer, the per-run ledger and the field-by-field mapping) lives in the
Trust repository: `src/migration/trust-network-import.ts`, migration
`0014_trust_network_import.sql` and `docs/migration/TRUST_NETWORK_IMPORT_MAPPING.md`.

## Why CORE exports and Trust imports

Trust never stores a CORE `identity_id`; a database constraint in its `trust_core_link`
forbids it. So only CORE can say which Trust account an identity is. The exporter translates
every `identity_id` through `account_link` (`system = 'wasla-trust'`, `status = 'active'`,
ADR 0027) and through nothing else: no match by name, phone or e-mail. The batch it writes
carries **Trust account ids only**, and the exporter searches the serialised batch for every
identity id it read before returning it.

## What it reads, and what it leaves frozen

The five tables of migration 0023: `trust_relationship`, `trust_circle`,
`trust_circle_member`, `trust_consent_log`, `trust_endorsement`. All in one
`REPEATABLE READ READ ONLY` transaction, so the tables are one snapshot and PostgreSQL itself
refuses any write.

A row leaves CORE only if every identity it names is linked. Everything else stays in CORE,
where ADR 0039 already refuses new writes, and is listed by reason in the CORE-internal report:

| Table | Frozen reasons |
|---|---|
| `trust_relationship` | `owner_unlinked`, `counterpart_unlinked`, `both_unlinked` |
| `trust_circle` | `owner_unlinked` |
| `trust_circle_member` | `expired_invite` (expired at `as_of`), `circle_frozen`, `member_unlinked` |
| `trust_consent_log` | `circle_frozen`, `actor_unlinked`, `subject_unlinked` |
| `trust_endorsement` | `not_mutual` (either consent missing or withdrawn), `endorser_unlinked`, `subject_unlinked`, `both_unlinked` |

No consent is composed: an endorsement is exported only if the endorser gave it and the
subject accepted it, and neither was withdrawn or hidden.

## The two files

- **Batch** (`wasla.trust-network-export.v1`): handed to Trust's `ops:trust-network-import`.
  Per table: rows with Trust account ids, the original timestamps (formatted by PostgreSQL,
  microseconds kept), a source row key (CORE circle and consent ids, never identity ids), a
  count and a content checksum over canonical lines. Trust recomputes the checksums and
  refuses a batch that does not match.
- **CORE report** (`wasla.trust-network-export-report.v1`): never sent to Trust. Frozen rows
  by CORE key, counts by reason, and a snapshot checksum over the five raw tables and
  `account_link`, so the operator can prove afterwards that the source did not change.

## Running it

```
DATABASE_URL=postgres://…@127.0.0.1:5432/<disposable copy> \
  node scripts/trust-network-export.mjs export --batch batch.json --report core-report.json [--as-of <iso>]
DATABASE_URL=… node scripts/trust-network-export.mjs verify-source --report core-report.json
```

`verify-source` exits 1 if any of the six tables changed since the export. Both files are
written with mode 0600.

### Guards (review of core#204, 2026-12-26)

- **Row security off, so a filtered role fails instead of exporting nothing.** Migration 0035
  gives every RLS table without a principal policy the transitional policy
  `wasla_core_app_transitional`, which admits only `wasla_core_app`. Any other role without
  BYPASSRLS reads zero rows with no error, so an export would leave as an empty batch and
  `verify-source` would answer `unchanged: true`. Both `export` and `verify-source` now run
  `SET LOCAL row_security = off` right after `BEGIN`, so PostgreSQL raises "query would be
  affected by row-level security policy" and the CLI exits 1. Run it as a superuser or as the
  owner of the tables.
- **An empty export is refused.** If every table exports zero rows, `export` exits 1 and writes
  no file, unless `--allow-empty` says that is expected.
- **The host is the one pg connects to.** The guard reads the target through pg's own
  `ConnectionParameters` (pg-connection-string's `parse()` plus `PGHOST`), not through
  `new URL().hostname`. So `?host=` (which overrides the URL's host), every host of a
  comma-separated list, and `hostaddr` (query or `PGHOSTADDR`) must all be `127.0.0.1`,
  `localhost` or `::1`. Unix-socket paths are refused, because the far side of a socket cannot
  be told from its path. Any refusal exits 2. `--allow-non-loopback` lifts the guard: step 4 is
  a trial on a disposable copy, and running against a shared database is the owner's decision
  (step 5).

## Tests

- `tests/trust-network-export.test.ts` (PostgreSQL; skips without `DATABASE_URL`): only edges
  with both ends linked leave, every frozen row is counted by reason, translation goes through
  `account_link` only, no identity id is in the batch, checksums are reproducible, the export
  is one read-only transaction with row security off and the source snapshot is unchanged
  afterwards, the CLI writes both files and refuses a non-loopback host. Since the review: a
  NOBYPASSRLS role with SELECT on all six tables fails with "query would be affected by
  row-level security policy" in `export` and `verify-source`, library and CLI; an all-empty
  export is refused without `--allow-empty`; `?host=`, `?hostaddr=`, host lists, unix sockets
  and `PGHOST`/`PGHOSTADDR` are refused. All of it runs in CI's "Verify against PostgreSQL" job
  (the host-guard cases also run without a database).
- End to end with Trust's importer: Trust `tests/core-live/trust-network-migration.test.ts`
  runs this exporter against the real CORE database that Trust's core-live CI job stands up,
  imports the batch into a disposable Trust database, and checks counts, checksums, re-run,
  resume after a destination failure, and that the CORE source is unchanged.
- Legacy writes are already refused: `tests/trust.test.ts`, "answers every legacy write with
  410 TRUST_MOVED and writes nothing" (ADR 0039).

## What this does not do

- It does not delete, drop or alter any CORE table or row. The source stays as it is.
- It has not run against any non-disposable database.
- It does not call Trust over HTTP: the plan's `POST /v1/service/network/import` is replaced by
  a file batch for this trial (recorded in Trust's mapping document).
