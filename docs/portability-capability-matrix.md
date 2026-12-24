# CORE portability capability matrix (2026-12-24)

Read from the code at `main` `246463ea`. Nothing here was deployed. No server, bucket, account or credential was
created. "Proven" means a CI job measures it on every PR. "Synthetic" means it runs only on a CI runner with
throwaway data. This is not a production claim: CI success is not production success.

## 1. Process split

| Process | Entry | Compose service | Role | Proven |
|---|---|---|---|---|
| API | `node dist/server.js` | `api` | HTTP, `/ready`, `/metrics` | CI `container` job and the host bundle (synthetic) |
| Relay (worker) | `node dist/relay.js` | `relay` | Four drains: `outbox`, `inbound`, `delivery`, `notification` (`src/platform/runtime/relay.ts`) | Relay logs four workers in the host bundle (synthetic) |
| Scheduler | none as a separate process | — | Each relay worker is a self-scheduling loop with its own `*_INTERVAL_MS`; there is no cron process | Code reading only |
| Migrations | `node scripts/db-migrate.mjs up` | `migrate` (one-shot, before API/relay) | Owner role `wasla_core_owner` | CI `Verify against PostgreSQL` |
| Edge / TLS | Caddy | `proxy` | TLS edge, keeps `/ready` and `/metrics` off the public route | Host bundle TLS edge (synthetic) |
| Backup | `deploy/backup/backup.sh` | `backup` (profile `backup`) | Logical dump, `age` encryption | Host bundle backup and restore drill (synthetic) |
| Observability | Prometheus, Alertmanager, node-exporter | profile `observability` | Metrics and alerts | Config only; no alert has been delivered to a person |

All images are OCI and pinned `tag@sha256` (`scripts/check-image-pins.mjs`, CI `verify`). The app image is built
from `Dockerfile`; compose takes it from `CORE_IMAGE`.

## 2. Adapters

| Capability | Adapters in code | Default | Not available / not proven |
|---|---|---|---|
| Database | PostgreSQL 17 (`pg`); in-memory for local tests only | PostgreSQL required when `NODE_ENV=production` | Managed Postgres providers: none tested |
| Payments | `tap.ts`, `moyasar.ts` behind `provider.ts` / `gateway.ts` | `WASLA_PAYMENTS_MODE` unset = disabled; only `sandbox` is accepted | Live mode is refused in code; no real money |
| Notifications | none | rows end `failed` with `channel_adapter_not_configured` | SMS, email, push: no provider wired |
| Backup engine (kit v2) | DB `adapters/postgres.mjs`, `adapters/file-snapshot.mjs`; storage `storage/local.mjs`, `storage/s3.mjs` | local | S3 adapter against a real bucket: not run (no bucket exists, none may be created without owner approval) |
| Backup verification | `verifier.mjs`, `seal.mjs`, `crypto.mjs` (client-side encryption, manifest) | — | Real off-site copy, WORM, anti-rollback on a real destination: not proven |

## 3. Host requirements

| Requirement | Value | Source |
|---|---|---|
| Container runtime | Docker Compose v2 | `deploy/compose.yaml` |
| Node (outside containers) | ≥ 20 | `package.json` `engines` |
| Network | 443 public (proxy only); Postgres, `/ready` and `/metrics` private | `deploy/Caddyfile`, `docs/hosting-readiness.md` |
| Secrets | env vars only (`deploy/core.env.example`); none baked into the image | `Dockerfile`, `core.env.example` |
| Hosting excluded | Render (owner decision); CasaOS on `waslareev.dpdns.org` is not official production | handover directive 2026-12-24 |

## 4. Smoke tests that exist

- `deploy/stack/up.sh` / `down.sh` / `contract-checks.mjs` / `tls-edge.mjs`: the independent host bundle job.
  It covers image, TLS edge, restart, backup and the restore drill, all on the CI runner.
- `deploy/restore-drill.sh`, `deploy/backup/dr-drill.sh`, `deploy/backup/restore-verify.sh`: synthetic data only.

## 5. Not proven

- A deployment on any real host. No production RPO/RTO measurement.
- A real off-site backup, or a restore from one.
- Any notification provider.
- Any live payment, which is forbidden.
- Running on a provider other than a GitHub-hosted runner.

Every row above that says "synthetic" needs a real-host measurement before it can be called production-ready. That
needs owner approval (production deploy, paid resources).
