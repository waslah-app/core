# Owner decisions — 2026-12-26 (third WASLA batch)

Recorded from the owner directive of 2026-12-26 (seven items, addressed to the
executor `uxxxug`). Only the decisions that bind CORE or all five repositories
are listed. They are owner decisions, not merge approvals: every PR still needs
green required checks and an independent Code Owner approval on its final head.
Nothing here changes a ruleset, a branch protection or a required check.

| # | Decision | Effect in CORE / all repos |
| --- | --- | --- |
| 1 | Trust network data moves to the **independent Trust-owned database**. The destination is Trust's own database, not Neon or Supabase by default. A plan or ADR alone does not complete the item. | Core tables in `db/migrations/0023_trust_network.sql` stay. No deletion or `DROP` of Core trust data until the transfer is verified and the removal step is approved separately. No irreversible production change without a recovery plan and a documented execution window. Plan: `waslah-app/trust` `docs/migration/TRUST_OWNERSHIP_MIGRATION.md`. |
| 1a | No blind copy and no INSERT unprotected against duplicates. Synthetic tests do not replace proof of a real transfer. Absence of callers in the five repos does not prove there are no external clients. | Status words "Trust Data Migrated", "Core Data Ownership Removed", "Trust Production Cutover Complete", "No Legacy Writers" and "Migration Verified" are not used until proven; use PARTIALLY VERIFIED or NOT VERIFIED. |
| 2 | Consumer pins are not updated just because Core moved ahead in documentation. Verification uses full SHAs and file fingerprints, never branch names or short SHAs. | `scripts/consumer-pins.mjs`, `docs/governance/CONSUMER_PINS.md`. |
| 3 (G-1) | The owner account alone holds permanent Admin. No account is granted Admin to ease execution. Protection rules are not weakened. Stop before any change that could lose control of the organisation. | Resolved by OWNER DECISION (direct owner confirmation on 2026-12-27, relayed to the executor and the reviewer): "Yes, uxxxug is my account; I confirm this as the owner of WASLA." That it is the only Admin is a measurement, not part of the decision. Measured 2026-12-26T23:22:50Z: `GET /orgs/waslah-app/members?role=admin` returns `uxxxug` only, so the earlier statement that all four Code Owner accounts were organisation Owners does not hold. Re-measured 2026-12-27T04:49:45Z and 2026-12-27T14:55:20Z: same result (`["uxxxug"]`). |
| 4 | CodeQL in a separate PR per repository: actions pinned to full SHAs, `security-events: write` on the analysis job only. A workflow file is not proof that Code Scanning works; results are not hidden and no security exceptions are created to show false success. | waslah-app/core#202 and its siblings in market, move-pro, trust and tools. Proof is analyses on `refs/heads/main`. |
| 5 | Merge policy: open non-draft PR; all required checks green on the current head; an independent Code Owner approval on that same head; no open critical threads; the head did not change after the approval; merge with `--match-head-commit`. No bypass and no use of Admin rights to merge. | Applies to every repo. |
| 6 | **The five official repositories (`core`, `market`, `move-pro`, `trust`, `tools`) stay Public until WASLA's commercial launch.** Switching any of them to Private, or changing visibility or access settings against this decision, is forbidden. | Public-repo hygiene: no secrets, credentials or personal data in commits, PRs, issues, logs or evidence. The absence of GitHub alerts is not proof that the repositories hold no secrets; history scans are recorded with their tool, version, scope and date. |
| 7 (SC-01) | SC-01 is verified on 2026-12-28 with fresh results only. | No "DR Verified" without a real restore, no "Penetration Tested", no "Production Ready" or "Launch Ready". |

Out of scope of this authorisation (unchanged): bypassing branch protection,
rulesets or required checks; using admin rights to skip reviews; touching the
forbidden Supabase or reserved databases; changing prices or fees or executing
financial transactions; publishing a commercial release.
