# Branch triage log — WASLA organisation, 2027-01-02 (Task 5a)

Method: a blobless clone of each repository, `git fetch --prune`, then for every remote branch except `main`:
`git rev-list --count origin/main..origin/<branch>`. A branch is deleted **only** if that count is `0`, meaning every
commit is reachable from `main` and nothing is lost. The head SHA is recorded so any branch can be restored with
`git push origin <sha>:refs/heads/<branch>`. Branches that are the head or base of an open PR were excluded (none
matched). Branches with commits ahead (Task 5b) are **not** touched here.

Measured `main` heads: core `9dc0744a7996` · trust `4dbb5f9e7e57` ·
move-pro `dd0d63364470` · tools `5dd8af17baea` ·
wasla-evidence `fd25a3502549`. market: 0 zero-ahead branches (14 ahead).

Totals (FACT): core 104 · trust 78 · move-pro 88 · tools 44 · wasla-evidence 12 → **326**. The directive's figure of 230 was
measured earlier. The difference is branches created since then, and that wasla-evidence and tools are counted here.

Decision for every row: **delete** (count 0, no open PR).

## core (104 branches)

| Branch | Head | Last commit | Ahead of main | PR |
|---|---|---|---|---|
| `chore/consumer-pin-market-4a2c7f1c` | `da024725bf5d` | 2026-12-25 | 0 | #191 merged |
| `chore/consumer-pin-move-pro-20261226` | `f6d799b4a166` | 2026-12-25 | 0 | #200 merged |
| `chore/consumer-pins-market-move-pro-20261224` | `d764ccad968b` | 2026-12-23 | 0 | #190 merged |
| `chore/consumer-pins-market-tools-20261223` | `3e51c06a61b6` | 2026-12-23 | 0 | #188 merged |
| `chore/consumer-pins-move-pro-market-20261223b` | `b27cf3d7ead4` | 2026-12-23 | 0 | #189 merged |
| `chore/consumer-pins-trust-tools-20261225` | `e88bbdf70179` | 2026-12-25 | 0 | #199 merged |
| `chore/drop-move-pro-vendored-waiver-20261223` | `7a5da6b61638` | 2026-12-23 | 0 | #187 merged |
| `chore/m46-fix-test-count` | `714ce3d8abf1` | 2026-09-15 | 0 | #50 merged |
| `chore/pins-move-pro-trust-2026-12-24` | `bcadadd34d10` | 2026-12-24 | 0 | #197 merged |
| `ci/apt-third-party-sources` | `7e8d340a35c4` | 2026-12-14 | 0 | #137 merged |
| `ci/codeql` | `1c9b530336a6` | 2026-12-26 | 0 | #202 merged |
| `ci/consumer-compat-market` | `37c1c92bf742` | 2026-12-10 | 0 | #95 merged |
| `ci/core-pins-round8` | `5c64aad36b8e` | 2026-12-18 | 0 | #175 merged |
| `ci/host-bundle-port-holder-diagnostics` | `2adc0aa00c54` | 2026-12-24 | 0 | #192 merged |
| `ci/integrity-1.2.2-step1` | `caca10d44312` | 2026-12-10 | 0 | #101 merged |
| `ci/integrity-1.2.2-step2` | `f26bd5aafbe8` | 2026-12-10 | 0 | #102 merged |
| `ci/merge-queue-step1` | `6cfae29c968b` | 2026-12-19 | 0 | #155 merged |
| `ci/merge-queue-step2` | `cb8ce2ace500` | 2026-12-19 | 0 | #156 merged |
| `ci/mirror-gcr-docker-hub-outage` | `62e7c9fd1b48` | 2026-12-18 | 0 | #165 merged |
| `ci/pin-gate-workflows-actions-v7` | `c2cc620a3d7a` | 2026-12-10 | 0 | #96 merged |
| `ci/r4g1-approval-freshness` | `daf428f67633` | 2026-12-26 | 0 | #206 merged |
| `ci/upgrade-gate-workflows-actions-v7` | `c931ef4c338e` | 2026-12-10 | 0 | #97 merged |
| `contracts/dec05-move-plans-planned` | `64ff2eaf2c3f` | 2026-12-15 | 0 | #145 merged |
| `contracts/move-pro-account-links-client` | `ed242587910a` | 2026-12-12 | 0 | #110 merged |
| `contracts/registry-compat-gate` | `1d2854510add` | 2026-12-11 | 0 | #104 merged |
| `contracts/registry-followups-145-26` | `8ddf3e22127f` | 2026-12-16 | 0 | #150 merged |
| `contracts/retire-adr0027-pin-waivers` | `9e802b3b36d7` | 2026-12-12 | 0 | #109 merged |
| `core/review-fixes` | `f31cf784ab65` | 2026-12-11 | 0 | #106 merged |
| `dependabot/npm_and_yarn/types/node-26.6.11` | `f19661519ccd` | 2026-12-10 | 0 | #76 merged |
| `dependabot/npm_and_yarn/vitest-5.1.2` | `98cd397a7674` | 2026-12-10 | 0 | #77 merged |
| `deps/pg-8.23.1-typescript-7` | `da5b22b9d687` | 2026-12-10 | 0 | #98 merged |
| `docs/adr-0022-integration-through-core` | `e0064e8aeb73` | 2026-12-03 | 0 | #55 merged |
| `docs/adr-0036-rls-db-contexts` | `3e163bc67575` | 2026-12-18 | 0 | #174 merged |
| `docs/backup-193-merged-status` | `465bf6c30acf` | 2026-12-24 | 0 | #195 merged |
| `docs/codeql-triage-2026-12-26` | `c1f306ee0af8` | 2026-12-26 | 0 | #205 merged |
| `docs/core-branch-inventory-20261226` | `d9e4d1caaf74` | 2026-12-25 | 0 | #201 merged |
| `docs/core-state-reverify-20261208` | `6765ca5597b4` | 2026-12-08 | 0 | #90 merged |
| `docs/ecosystem-ownership-org-paths` | `00a235534992` | 2026-12-19 | 0 | #138 merged |
| `docs/g1-org-admins-measured` | `8bd8bf5146d1` | 2026-12-26 | 0 | #207 merged |
| `docs/g1-owner-account-confirmed` | `0fa4592a2891` | 2026-12-27 | 0 | #208 merged |
| `docs/handover-audit-20261224` | `6e882ebea7ad` | 2026-12-24 | 0 | #196 merged |
| `docs/hosting-readiness` | `3d02bcae1159` | 2026-12-03 | 0 | #56 merged |
| `docs/hosting-target-owned-server-no-render` | `57ff3c366ab7` | 2026-12-19 | 0 | #158 merged |
| `docs/legacy-names-waslah-app` | `fb2adeecf995` | 2026-12-19 | 0 | #162 merged |
| `docs/move-repository-reference` | `b3cd763360c2` | 2026-12-08 | 0 | #91 merged |
| `docs/owner-decisions-2026-12-26` | `536aced5c74f` | 2026-12-26 | 0 | #203 merged |
| `docs/ownership-matrix-finance-books` | `479dd776066f` | 2026-12-12 | 0 | #111 merged |
| `docs/portability-capability-matrix` | `8f79e9fe5412` | 2026-12-24 | 0 | #198 merged |
| `docs/roadmap-tool-registry` | `2959b6faee58` | 2026-12-09 | 0 | #93 merged |
| `docs/stage-0-architecture` | `adde723ef234` | 2026-12-05 | 0 | #62 merged |
| `feat/account-link-basis-erasure` | `99b15131c771` | 2026-12-16 | 0 | #153 merged |
| `feat/finance-composition-root` | `308647d6f5ba` | 2026-12-14 | 0 | #135 merged |
| `feat/finance-documents-payments` | `3c873f1a2cb4` | 2026-12-14 | 0 | #134 merged |
| `feat/geography-governorate-tier` | `e4996d3075f4` | 2026-12-16 | 0 | #131 merged |
| `feat/identity-public-handle` | `7a409546a062` | 2026-11-29 | 0 | #54 merged |
| `feat/m46-oldest-age-gauges` | `2cd63bd87633` | 2026-09-15 | 0 | #48 merged |
| `feat/tool-registry-contract` | `d24f647f431c` | 2026-12-09 | 0 | #92 merged |
| `feat/tools-permissions` | `4d52286c6709` | 2026-12-14 | 0 | #130 merged |
| `feat/trust-module` | `8621ae3a00f2` | 2026-12-04 | 0 | #60 merged |
| `feat/trust-network-export` | `14fb4dc224b9` | 2026-12-26 | 0 | #204 merged |
| `fix/backup-b5-header-only-opacity` | `6898c2cd34ac` | 2026-12-30 | 0 | #218 merged |
| `fix/d01-per-product-channel-scope` | `f1ba4a65521a` | 2026-12-20 | 0 | #181 merged |
| `fix/deploy-image-digest-pins` | `530535165f1d` | 2026-12-18 | 0 | #167 merged |
| `fix/f-rl-1-network-ceiling` | `3d5c62d8be7c` | 2026-12-18 | 0 | #148 merged |
| `fix/f17-runtime-role-separation` | `97b0e2d8bfaf` | 2026-12-17 | 0 | #149 merged |
| `fix/f17c-truncate-guard` | `6b4a646e1bc0` | 2026-12-18 | 0 | #147 merged |
| `fix/identity-first-contact-race` | `e1403b96a8d1` | 2026-12-16 | 0 | #151 merged |
| `fix/membership-role-ceiling` | `d1de0dd55397` | 2026-12-16 | 0 | #154 merged |
| `fix/platform-operator-surfaces` | `37fe9f9b2a6d` | 2026-12-16 | 0 | #159 merged |
| `fix/registry-drop-move-pro-waiver` | `973e324da473` | 2026-12-16 | 0 | #161 merged, #142 merged |
| `fix/registry-ignore-tools-plans-test` | `df640b41add8` | 2026-12-16 | 0 | #160 merged |
| `fix/registry-market-s18b-identities-test` | `198f050d6094` | 2026-12-16 | 0 | #166 merged |
| `fix/registry-move-pro-63-refs` | `51b5899e64b8` | 2026-12-16 | 0 | #164 merged |
| `fix/registry-move-pro-geography-regions` | `32fc4a3fb1f8` | 2026-12-15 | 0 | #143 merged |
| `fix/registry-tools-34-fail-closed-test` | `d7030e65c670` | 2026-12-17 | 0 | #170 merged |
| `fix/registry-trust-relay-resilience` | `9ee549667ebf` | 2026-12-14 | 0 | #140 merged |
| `fix/registry-x2-consumer-refs` | `fa69c58799a1` | 2026-12-14 | 0 | #139 merged |
| `fix/remove-legacy-identity` | `2ce2bd414260` | 2026-12-19 | 0 | #179 merged |
| `fix/session-issue-role-ceiling` | `d5f85dba6633` | 2026-12-16 | 0 | #163 merged |
| `fix/stack-tools-evidence-store-off` | `b9ccc0c2bf95` | 2026-12-17 | 0 | #169 merged |
| `fix/trust-legacy-write-freeze-185` | `eb0883b06602` | 2026-12-22 | 0 | #186 merged |
| `gate/doc-gate-integrity` | `7f03033d63af` | 2026-12-06 | 0 | #67 merged |
| `gate/verifier-anchor-step1` | `35bd88139eed` | 2026-12-08 | 0 | #87 merged |
| `gate/verifier-anchor-step1b` | `27a3e5bb773b` | 2026-12-08 | 0 | #88 merged |
| `gate/verifier-anchor-step2` | `fc1a3b655cfd` | 2026-12-08 | 0 | #89 merged |
| `gates/af-iso-02-retrigger-own-pr` | `9ed436dce060` | 2026-12-29 | 0 | #213 merged |
| `gates/approval-freshness-arrival-af-core-01` | `dacee075abf0` | 2026-12-29 | 0 | #211 merged |
| `gates/consumer-pins-2026-12-22` | `16d716edf6eb` | 2026-12-22 | 0 | #184 merged |
| `gates/doc-gate-1.0.1-pins-step1` | `2b8c3dab35a9` | 2026-12-27 | 0 | #209 merged |
| `gates/doc-gate-1.1.0-pins-step1` | `241d7773acea` | 2026-12-30 | 0 | #215 merged |
| `gates/doc-gate-1.1.0-step2` | `4bf154c52e72` | 2027-01-01 | 0 | #216 merged |
| `governance/alerts-register` | `608288a01270` | 2026-12-07 | 0 | #82 merged |
| `hosting/close-h1-h4` | `ee102232bec6` | 2026-12-04 | 0 | #57 merged |
| `hosting/pool-error-survival` | `c6a6e7e86c92` | 2026-12-04 | 0 | #58 merged |
| `identity/account-links` | `b8fc6df91d89` | 2026-12-12 | 0 | #108 merged |
| `money/provider-payments` | `7d5e453c0c78` | 2026-12-11 | 0 | #105 merged |
| `registry/market-consumer-truth` | `8255bcbcfc00` | 2026-12-11 | 0 | #107 merged |
| `runtime/relay-workers` | `a3e68390b13f` | 2026-12-04 | 0 | #61 merged |
| `sec/check-roadmap-option-refs` | `282c971fad1e` | 2027-01-01 | 0 | #221 merged |
| `sec/codeql-contract-registry-escape` | `c24b6c4f2bb2` | 2027-01-01 | 0 | #220 merged |
| `sec/rls-batch1-idempotency-key` | `a95436bff5a0` | 2026-12-18 | 0 | #171 merged |
| `test/af-iso-02-shared` | `4bdc317927d3` | 2026-12-28 | 0 | #214 closed |
| `test/af-prearrival-211` | `1888db5d9b6c` | 2026-12-28 | 0 | — |
| `test/identity-register-race-carryover` | `95eba066da43` | 2026-12-18 | 0 | #157 merged |

## trust (78 branches)

| Branch | Head | Last commit | Ahead of main | PR |
|---|---|---|---|---|
| `chore/core-pin-52f296a4` | `cf89bbb80019` | 2026-12-20 | 0 | #115 merged |
| `chore/core-pin-da9e2c5e` | `7c1ed7ef77c8` | 2026-12-26 | 0 | #125 merged |
| `chore/core-pin-e5b93e68` | `fb1d2072ddf5` | 2026-12-26 | 0 | #131 merged |
| `chore/workflow-pin-84f073a4` | `5779b78e52fa` | 2026-12-19 | 0 | #116 merged |
| `ci/codeql` | `c8019889f76b` | 2026-12-26 | 0 | #126 merged |
| `ci/core-pin-709c6b0` | `65589672a778` | 2026-12-12 | 0 | #65 merged |
| `ci/core-pin-d329b7d-step2` | `17d70b98bb03` | 2026-12-11 | 0 | #61 merged |
| `ci/doc-gate-concurrency-per-sha-129` | `6277bdb59b22` | 2026-12-27 | 0 | #134 merged |
| `ci/doc-gate-engine-1.1.0-step1` | `f64c56f89f48` | 2027-01-01 | 0 | #150 merged |
| `ci/f07c-pins-step1` | `21dc8bebe817` | 2026-12-16 | 0 | #91 merged |
| `ci/f07c-slugs-step2` | `816310bcda0c` | 2026-12-17 | 0 | #99 merged |
| `ci/f2-move-pro-canonical-step1` | `dd4b55c4abcf` | 2026-12-24 | 0 | #121 merged |
| `ci/f2-move-pro-canonical-step2` | `de798ca27f48` | 2026-12-24 | 0 | #122 merged |
| `ci/integrity-1.2.1-step2` | `af08074f8730` | 2026-12-10 | 0 | #52 merged |
| `ci/integrity-1.2.2-step1` | `56702a2a1d78` | 2026-12-10 | 0 | #53 merged |
| `ci/integrity-1.2.2-step2` | `f5c8568ca500` | 2026-12-10 | 0 | #54 merged |
| `ci/merge-queue-step1` | `7cb8b2e2278a` | 2026-12-16 | 0 | #96 merged |
| `ci/merge-queue-step2` | `b689087a0272` | 2026-12-16 | 0 | #97 merged |
| `ci/pin-gate-workflows-actions-v7` | `59235deb6d6a` | 2026-12-10 | 0 | #47 merged |
| `ci/trust-public-perms-pins-step1` | `23440301bfb6` | 2026-12-12 | 0 | #67 merged |
| `ci/upgrade-gate-workflows-actions-v7` | `15c567c7128b` | 2026-12-10 | 0 | #48 merged |
| `ci/xpin02-core-pin-freshness-warn` | `3e37e180ddac` | 2026-12-26 | 0 | #132 merged |
| `dependabot/npm_and_yarn/npm-minor-patch-250b6f28d2` | `9d667e552df2` | 2026-12-14 | 0 | #87 merged |
| `dependabot/npm_and_yarn/npm-minor-patch-4c24e1076e` | `7e9c7a01e912` | 2026-12-22 | 0 | #117 merged |
| `deps/types-node-track-runtime` | `b954fd7a3c6b` | 2026-12-14 | 0 | #89 merged |
| `docs/codeql-triage-2027-01-01` | `3e2ddfb7ab28` | 2027-01-01 | 0 | #149 merged |
| `docs/execution-state-notice-20261224` | `8307842956b3` | 2026-12-24 | 0 | #120 merged |
| `docs/f13-erasure-open-items` | `d419503fee22` | 2026-12-16 | 0 | #94 merged |
| `docs/identity-adr-state-triage` | `b6a92326ac24` | 2026-12-12 | 0 | #66 merged |
| `docs/owner-decisions-2026-12-26` | `6bd7615807dd` | 2026-12-27 | 0 | #127 merged |
| `docs/owner-decisions-d01-d06` | `df4fc4e94d41` | 2026-12-19 | 0 | #114 merged |
| `docs/owner-decisions-uxxxug-wording` | `4beb6f441662` | 2026-12-27 | 0 | #135 merged |
| `docs/trust-ownership-migration-plan` | `73bbf0acc6ab` | 2026-12-14 | 0 | #86 merged |
| `feat/admin-outbox-status` | `0fea73f8c659` | 2026-12-13 | 0 | #83 merged |
| `feat/core-erasure-party` | `333a0dd4e68f` | 2026-12-19 | 0 | #100 merged |
| `feat/tr-7-core-identity-consumer` | `e38abe6cfbff` | 2026-12-11 | 0 | #59 merged |
| `feat/trust-network-import` | `8d8c2c8beb13` | 2026-12-26 | 0 | #128 merged |
| `fix/codeql-3-4-core-live-origin-form` | `526f27338831` | 2026-12-27 | 0 | #137 merged |
| `fix/contact-erasure-f13` | `482d56b5209e` | 2026-12-15 | 0 | #90 merged |
| `fix/drift-missing-root-message` | `b733ab49781a` | 2026-12-24 | 0 | #123 merged |
| `fix/export-identity-verification` | `4fb9a3ac6ac3` | 2026-12-11 | 0 | #63 merged |
| `fix/http-pool-error-handler` | `e63005c05411` | 2026-12-18 | 0 | #108 merged |
| `fix/login-lockout-per-client` | `4473c1be557f` | 2026-12-18 | 0 | #106 merged |
| `fix/otp-tiered-limits-f16` | `fffdaa5419e0` | 2026-12-17 | 0 | #92 merged |
| `fix/retire-legacy-id-retained-reason` | `61f2a0e6190d` | 2026-12-19 | 0 | #113 merged |
| `fix/suspension-revokes-sessions` | `12ccaf318ae9` | 2026-12-17 | 0 | #103 merged |
| `fix/tr8-blocked-attempt-policy` | `e9000a2b4755` | 2026-12-14 | 0 | #84 merged |
| `gate/verifier-anchor-step1` | `9cab7f304296` | 2026-12-08 | 0 | #38 merged |
| `gate/verifier-anchor-step1b` | `b27181ac5c25` | 2026-12-08 | 0 | #39 merged |
| `gate/verifier-anchor-step2` | `e02572d57514` | 2026-12-08 | 0 | #40 merged |
| `gates/af-iso-02-retrigger-own-pr` | `10521f344272` | 2026-12-28 | 0 | #140 merged |
| `gates/approval-freshness-arrival-to-pr` | `16c4876c4a79` | 2027-01-01 | 0 | #139 merged |
| `gates/approval-freshness-port-p1-1` | `c3dd20ad33ae` | 2026-12-27 | 0 | #138 merged |
| `gates/ci-contexts-source` | `d90d2698d9d8` | 2026-12-29 | 0 | #145 merged |
| `gates/ci-contexts-source-pins` | `fb59eeb1409f` | 2026-12-29 | 0 | #144 merged |
| `gates/ci-pin-core-38d4275` | `87213aee6190` | 2026-12-16 | 0 | #101 merged |
| `gates/ci-pins-107` | `5aaa93884293` | 2026-12-19 | 0 | #109 merged |
| `gates/ci-pins-combined-97-99-100` | `5672cdc0d0e4` | 2026-12-16 | 0 | #102 merged |
| `gates/core-pin-709c6b0-step1` | `6d8b8586341c` | 2026-12-12 | 0 | #64 merged |
| `gates/core-pin-d329b7d-step1` | `3353544e5355` | 2026-12-11 | 0 | #60 merged |
| `gates/doc-gate-pin-129-step1` | `a98e156a1b4f` | 2026-12-27 | 0 | #133 merged |
| `gates/drift-in-ci` | `c904a5124b88` | 2026-12-07 | 0 | #26 merged |
| `gates/pins-private-repo-auth` | `7219b1ed5028` | 2026-12-07 | 0 | #22 merged |
| `gates/pins-statuses-permission` | `8c449a288459` | 2026-12-07 | 0 | #24 merged |
| `gates/pre-approve-ci-core-pin-da9e2c5e` | `e12cd28ec7f7` | 2026-12-25 | 0 | #124 merged |
| `gates/pre-approve-ci-core-pin-e5b93e68` | `f81747572b22` | 2026-12-26 | 0 | #130 merged |
| `gates/private-repo-auth-workflow` | `339b07f75875` | 2026-12-07 | 0 | #23 merged |
| `gates/schema-drift-stage2` | `ad62ae1cbeae` | 2026-12-07 | 0 | #20 merged |
| `gates/statuses-permission` | `48a7904e5aa4` | 2026-12-07 | 0 | #25 merged |
| `gates/verifier-1.5.0-code` | `cd7ba2ef2328` | 2026-12-30 | 0 | #147 merged |
| `gates/verifier-1.5.0-pins` | `145ca701ec1b` | 2026-12-30 | 0 | #146 merged |
| `gov/codeowners-xuuux-voox` | `fe3040df76f7` | 2026-12-15 | 0 | #93 merged |
| `rebuild/trust-public-perms` | `b5ee850b772f` | 2026-12-12 | 0 | #68 merged |
| `sec/runtime-role-separation` | `8d132301c781` | 2026-12-16 | 0 | #98 merged |
| `test/core-live-bearer` | `1ed3ce988f7d` | 2026-12-10 | 0 | #49 merged |
| `test/issue-36-device-a11y-v2` | `c02795614b72` | 2026-12-11 | 0 | #62 merged |
| `test/outbox-relay-resilience` | `129f10d7f88c` | 2026-12-14 | 0 | #85 merged |
| `test/queue-evidence-assertion` | `cbbc551966f9` | 2026-12-19 | 0 | #95 merged |

## move-pro (88 branches)

| Branch | Head | Last commit | Ahead of main | PR |
|---|---|---|---|---|
| `chore/core-pin-52f296a4` | `c5e7a13e4285` | 2026-12-20 | 0 | #96 merged |
| `chore/core-pin-a75c3d61-20261223` | `0d07d09cdb8b` | 2026-12-23 | 0 | #103 merged |
| `chore/core-pin-da9e2c5e-20261226` | `2f1408068218` | 2026-12-25 | 0 | #113 merged |
| `ci/af-iso-02-retrigger-port` | `0902b6068055` | 2027-01-01 | 0 | #136 merged |
| `ci/artifact-actions-v7-v8` | `edd6460ffc7f` | 2026-12-10 | 0 | #45 merged |
| `ci/codeql-20261226` | `fe6d289621b4` | 2026-12-26 | 0 | #114 merged |
| `ci/core-clone-canonical-slug-20261224` | `1cfc7d5d9962` | 2026-12-24 | 0 | #107 merged |
| `ci/dependabot-lockfile-ignore-scripts-20261225` | `16b898c6168b` | 2026-12-25 | 0 | #108 merged |
| `ci/dhc02-download-hash-check` | `2a90e298d91e` | 2026-12-29 | 0 | #134 merged |
| `ci/dhc03-download-hash-check` | `d2d13c01eba4` | 2026-12-29 | 0 | #135 merged |
| `ci/doc-gate-engine-1.1.0-step1` | `05bc13869a7c` | 2027-01-01 | 0 | #142 merged |
| `ci/f007g-download-hash-check` | `0745d78f6b59` | 2026-12-29 | 0 | #133 merged |
| `ci/integrity-1.2.2-step1` | `832e14a07850` | 2026-12-10 | 0 | #43 merged |
| `ci/integrity-1.2.2-step2` | `0c1e1ae4b817` | 2026-12-10 | 0 | #44 merged |
| `ci/merge-queue-step1` | `d1be89989082` | 2026-12-19 | 0 | #77 merged |
| `ci/merge-queue-step2` | `96ba86fc2087` | 2026-12-19 | 0 | #78 merged |
| `ci/mirror-gcr-docker-hub-outage` | `09c8bc9a6c74` | 2026-12-18 | 0 | #89 merged |
| `ci/pin-gate-workflows-actions-v7` | `d8b0672f5d36` | 2026-12-10 | 0 | #39 merged |
| `ci/pin-integrity-1.2.1-step1` | `58820d24369d` | 2026-12-10 | 0 | #42 merged |
| `ci/workflow-permissions-push-header-20261225` | `5d0452273d6c` | 2026-12-25 | 0 | #109 merged |
| `ci/xpin02-core-pin-freshness-warn` | `6b6ef66377f3` | 2026-12-27 | 0 | #122 merged |
| `contracts/core-v1-account-links` | `4cfb6240f8f4` | 2026-12-12 | 0 | #53 merged |
| `core-integration/o9-resume` | `4cab73f37f27` | 2026-12-12 | 0 | #54 merged |
| `dependabot/docker/docker/upstash-rest-shim/oven/bun-1.5.0` | `29ddc1c4cfcb` | 2026-12-22 | 0 | #99 merged |
| `dependabot/npm_and_yarn/apps/miniapp/preact-render-to-string-6.8.4` | `3e8bbf6a541f` | 2026-12-14 | 0 | #65 merged |
| `deps/bun-1-4-5-deferrals` | `09a058c44c1c` | 2026-12-11 | 0 | #52 merged |
| `deps/defer-preact-11-measured` | `b0a06a2a18cc` | 2026-12-10 | 0 | #47 merged |
| `deps/hono-4.13.26-20261225` | `b71e165ba467` | 2026-12-25 | 0 | #110 merged |
| `deps/package-lock-resync-20261226` | `ddf99d3fd3e6` | 2026-12-25 | 0 | #111 merged |
| `deps/patch-render-to-string-bun` | `1858ca3d5142` | 2026-12-10 | 0 | #46 merged |
| `deps/ws-8.23.4-advisories` | `50508921d1a7` | 2027-01-01 | 0 | #139 merged |
| `docs/af-isolation-attribution` | `a3561062fb39` | 2026-12-28 | 0 | #128 merged |
| `docs/codeql-triage-20261226` | `207776a6acc1` | 2026-12-27 | 0 | #115 merged |
| `docs/codeql-triage-37-row-correction` | `2be41337f56b` | 2026-12-27 | 0 | #125 merged |
| `docs/d02-legacy-move-erasure-adr` | `be7fe09cd49f` | 2026-12-19 | 0 | #95 merged |
| `docs/dependabot-npm-patch-finding` | `f118bc7b837f` | 2026-12-10 | 0 | #48 merged |
| `docs/identity-provider-options-adr0164-superseded-101` | `9b19d451d9d1` | 2026-12-23 | 0 | #102 merged |
| `docs/neutral-jafucho-wording-20261223` | `2f1216e4f8ad` | 2026-12-23 | 0 | #106 merged |
| `docs/prd-004-007-retired-infra-audit-20261223` | `570b03ad5e98` | 2026-12-23 | 0 | #104 merged |
| `docs/prd-gate-retired-infra-evidence-20261222` | `fdfca515528b` | 2026-12-22 | 0 | #100 merged |
| `docs/status-production-rows-audit-20261223` | `2baa2fe9f4f7` | 2026-12-23 | 0 | #105 merged |
| `docs/system-state-freshness-20261227` | `1c4fe751442d` | 2026-12-27 | 0 | #124 merged |
| `docs/wr-94-branch-triage-inventory-20261226` | `33a16cf67ef7` | 2026-12-25 | 0 | #112 merged |
| `feat/provider-refunds` | `d25559f4ae30` | 2026-12-11 | 0 | #51 merged |
| `feat/wr-87-core-erasure-path` | `4829495a6972` | 2026-12-17 | 0 | #81 merged |
| `feat/wr-88-core-geography-link` | `569902e85ed6` | 2026-12-15 | 0 | #62 merged |
| `feat/wr-91-provider-subscriptions` | `6f38361ef042` | 2026-12-16 | 0 | #64 merged |
| `fix/codeql-45-50-capacity-evidence-dir` | `7dff6e7bd68f` | 2026-12-27 | 0 | #121 merged |
| `fix/codeql-52-local-storage-perms` | `a66db49d7133` | 2026-12-27 | 0 | #119 merged |
| `fix/codeql-53-run-manifest-private-write` | `ea801f518c46` | 2027-01-01 | 0 | #140 merged |
| `fix/codeql-55-truncate-race` | `132b9ed30cb2` | 2026-12-26 | 0 | #123 merged |
| `fix/codeql-offsite-tarslip` | `d1269100fdbc` | 2026-12-26 | 0 | #117 merged |
| `fix/codeql-workflow-permissions` | `e4523aa543f5` | 2026-12-26 | 0 | #116 merged |
| `fix/d8-test-city-residue` | `dd15eda8528a` | 2026-12-10 | 0 | #41 merged |
| `fix/f-mp-rt-1-silent-transport` | `42ce6a073ce6` | 2026-12-19 | 0 | #74 merged |
| `fix/f007-age-sha256` | `1ae80152059d` | 2026-12-28 | 0 | #131 merged |
| `fix/find-offering-lapsed-holds` | `d9fb7958c400` | 2026-12-14 | 0 | #68 merged |
| `fix/integration-city-leak-guard` | `56815af33dc1` | 2026-12-16 | 0 | #86 merged |
| `fix/load01m-test-unique-fetch-counter` | `9fb0043cdd06` | 2026-12-16 | 0 | #88 merged |
| `fix/offsite-extract-dup-atomic` | `7a8f8deb0f80` | 2026-12-26 | 0 | #118 merged |
| `fix/payments-sandbox-only` | `7619d787d367` | 2026-12-17 | 0 | #80 merged |
| `fix/r5-s1-shim-token-required` | `fd24b6d77fa3` | 2026-12-27 | 0 | #120 merged |
| `fix/remove-legacy-identity-link` | `54635f523e7e` | 2026-12-19 | 0 | #93 merged |
| `fix/revendor-core-openapi-tools-access` | `8a27f4957cd9` | 2026-12-14 | 0 | #69 merged |
| `fix/revendor-core-v1-38d4275` | `94d2a1d51a3b` | 2026-12-16 | 0 | #83 merged |
| `fix/revendor-core-v1-identity-read` | `f5011e400c29` | 2026-12-10 | 0 | #40 merged |
| `fix/revendor-outbound-delivery-eb905ab` | `85166db96ea4` | 2026-12-16 | 0 | #82 merged |
| `fix/sc-pg-01-pgdg-key-fingerprint` | `b89b422d7554` | 2026-12-29 | 0 | #132 merged |
| `fix/wr-91-start-subscription-advisory-lock` | `7206f3705f8c` | 2026-12-16 | 0 | #79 merged |
| `fix/wr62-restrict-sqlstate-pg18` | `79635b7c921b` | 2026-12-15 | 0 | #70 merged |
| `fix/wr62-version-read-fails-loudly` | `497df775b3bf` | 2026-12-16 | 0 | #75 merged |
| `gate/verifier-anchor-step1` | `91f5896553a5` | 2026-12-08 | 0 | #33 merged |
| `gate/verifier-anchor-step1b` | `de661d4f4ece` | 2026-12-08 | 0 | #35 merged |
| `gate/verifier-anchor-step2` | `7cba1c8f956c` | 2026-12-08 | 0 | #36 merged |
| `gates/approval-freshness-arrival-to-pr` | `de16d9d62c03` | 2026-12-28 | 0 | #127 merged |
| `gates/approval-freshness-port-p1-1` | `a3658cb4e17d` | 2026-12-27 | 0 | #126 merged |
| `gates/f07-pin-waslah-core-refs` | `a41ed961852e` | 2026-12-16 | 0 | #71 merged |
| `gov/codeowners-xuuux-voox` | `1e01510650f9` | 2026-12-15 | 0 | #72 merged |
| `governance/dec-26-owner-directive-naming` | `50606b8c2a99` | 2026-12-12 | 0 | #55 merged |
| `ops/retire-render-blueprint` | `ce9cd284d4a0` | 2026-12-19 | 0 | #84 merged |
| `sec/deploy-image-digest-pins` | `a314fcf2ae16` | 2026-12-17 | 0 | #90 merged |
| `sec/f-rls-4-anon-truncate-surface` | `11750811759e` | 2026-12-18 | 0 | #73 merged |
| `sec/git-helpers-option-refs` | `b4277ae2aea5` | 2027-01-01 | 0 | #141 merged |
| `sec/sec-15-vite-8-3-7` | `a6f2d4570180` | 2026-12-16 | 0 | #87 merged |
| `test/unsubscribed-negotiation-stage-timing` | `a6b93fe46d42` | 2026-12-30 | 0 | #138 merged |
| `wr-87-core-link` | `796a3cfc0ad0` | 2026-12-16 | 0 | #63 merged |
| `wr-96-real-resource-bookings` | `d42d2b3c9f5d` | 2026-12-14 | 0 | #66 merged |
| `wr-97-booking-hold-expiry` | `eb280a754ad1` | 2026-12-14 | 0 | #67 merged |

## tools (44 branches)

| Branch | Head | Last commit | Ahead of main | PR |
|---|---|---|---|---|
| `chore/core-pin-ebfad787` | `bb73b97db8be` | 2026-12-15 | 0 | #26 merged |
| `ci/codeql` | `c63c4e27c680` | 2026-12-26 | 0 | #58 merged |
| `ci/merge-group-trigger` | `ae76c86c4add` | 2026-12-16 | 0 | #32 merged |
| `dependabot/npm_and_yarn/vitest-5.1.2` | `d34e515d5a6b` | 2026-12-10 | 0 | #10 merged |
| `deps/typescript-7` | `41118787a95e` | 2026-12-10 | 0 | #12 merged |
| `docs/af-isolation-attribution` | `dda650075e50` | 2026-12-28 | 0 | #65 merged |
| `docs/codeql-triage-2026-12-26` | `2a67b7c5aa13` | 2026-12-27 | 0 | #59 merged |
| `docs/openapi-control-plane` | `0cfebff8a63b` | 2026-12-24 | 0 | #54 merged |
| `docs/risk-t15-firecracker-guest-seccomp` | `14bf674e338e` | 2026-12-18 | 0 | #41 merged |
| `docs/server-route-table-scopes-54-I2` | `bf79ee7c4e80` | 2026-12-25 | 0 | #56 merged |
| `docs/test-count` | `b2d42580b199` | 2026-12-11 | 0 | #17 merged |
| `feat/control-plane` | `53132d4abd1a` | 2026-12-13 | 0 | #22 merged |
| `feat/control-plane-image` | `1bf306291ffe` | 2026-12-18 | 0 | #40 merged |
| `feat/evidence-store-dual-destination` | `2af1c0d1643e` | 2026-12-17 | 0 | #33 merged |
| `feat/scoped-consumer-credentials` | `7a62efab7349` | 2026-12-24 | 0 | #53 merged |
| `fix/audit-recovery-scans-whole-tail` | `8bde232a8e38` | 2026-12-16 | 0 | #31 merged |
| `fix/codeql-3-health-probe-race` | `edc4baf5e517` | 2026-12-26 | 0 | #61 merged |
| `fix/codeql-4-probe-digest-race` | `43602ad36a86` | 2026-12-26 | 0 | #60 merged |
| `fix/codeql-8-tool-artifact-mode` | `3448a93975af` | 2026-12-26 | 0 | #62 merged |
| `fix/consumer-owner-scoped-reads` | `cc72e5f91513` | 2026-12-24 | 0 | #55 merged |
| `fix/control-plane-approval-digest-wal-audit` | `6c6817615abc` | 2026-12-13 | 0 | #23 merged |
| `fix/evidence-chain-v2-f18` | `daa50ca0a9f1` | 2026-12-16 | 0 | #27 merged |
| `fix/guest-tool-seccomp` | `8468f73b02bc` | 2026-12-18 | 0 | #42 merged |
| `fix/http-handler-crash-on-malformed-target` | `fd544d4a9dd1` | 2026-12-16 | 0 | #29 merged |
| `fix/node26-image-and-ci` | `785e4d260530` | 2026-12-19 | 0 | #46 merged |
| `fix/production-fail-closed-preflight` | `21d247ee85a9` | 2026-12-17 | 0 | #34 merged |
| `fix/rate-limit-per-credential-54-I3` | `c6bc2ededdb1` | 2026-12-25 | 0 | #57 merged |
| `fix/risk-register-unique-ids` | `c2135639c2bf` | 2026-12-16 | 0 | #30 merged |
| `fix/runner-client-refuses-redirects` | `0a33164077eb` | 2026-12-19 | 0 | #48 merged |
| `fix/runner-degraded-mode-threads-51` | `b7ed07f02d32` | 2026-12-22 | 0 | #52 merged |
| `fix/runner-digest-before-exec` | `eb9c2b5cfba7` | 2026-12-10 | 0 | #2 merged |
| `fix/runner-url-transport` | `86b18f9c3344` | 2026-12-18 | 0 | #43 merged |
| `fix/seccomp-closed-tail` | `d479ca083c4e` | 2026-12-18 | 0 | #39 merged |
| `fix/transition-actor-from-core-principal` | `92c4a97158a2` | 2026-12-17 | 0 | #36 merged |
| `gates/af-iso-02-retrigger-own-pr` | `54bf56cb338a` | 2026-12-28 | 0 | #67 merged |
| `gates/approval-freshness-arrival-to-pr` | `5fd923f33e25` | 2026-12-28 | 0 | #64 merged |
| `gates/approval-freshness-port-p1-1` | `ac85475d52b0` | 2026-12-27 | 0 | #63 merged |
| `gov/codeowners-xuuux-voox` | `392b978df06a` | 2026-12-15 | 0 | #28 merged |
| `security/core-identity-binding` | `df7bfc80a89b` | 2026-12-11 | 0 | #16 merged |
| `security/node26-iomax` | `66978ff5cd69` | 2026-12-11 | 0 | #18 merged |
| `security/runner-tiers-seccomp-cgroup-egress` | `a45149b420c7` | 2026-12-11 | 0 | #14 merged |
| `security/sca-license-fuzz` | `3497eeb3ea3c` | 2026-12-11 | 0 | #15 merged |
| `test/af-iso-shared-sha` | `dda650075e50` | 2026-12-28 | 0 | #66 closed |
| `test/vm-teardown-and-pids-proof` | `bf84a35fad60` | 2026-12-13 | 0 | #21 merged |

## wasla-evidence (12 branches)

| Branch | Head | Last commit | Ahead of main | PR |
|---|---|---|---|---|
| `r11/adversarial-results` | `2d18fc3d9e96` | 2026-12-30 | 0 | #8 merged |
| `r11/executor-forensic-and-inventory` | `5401a7024a2c` | 2026-12-30 | 0 | #7 merged |
| `r11/executor-round11-3` | `cd22d2a57c1c` | 2026-12-31 | 0 | #9 merged |
| `r12/f001-deletion` | `b78b87570012` | 2026-12-31 | 0 | #10 merged |
| `r13/executor` | `8bad11c81ea3` | 2027-01-01 | 0 | #11 merged |
| `r13/executor-8` | `90879852b1dd` | 2027-01-01 | 0 | #12 merged |
| `reports/round-04-executor-triage` | `f027b5980e16` | 2027-01-01 | 0 | #1 merged |
| `reports/round-05-executor` | `6a2e7922afa1` | 2026-12-30 | 0 | #2 merged |
| `reports/round-06-executor` | `4563b7832e84` | 2026-12-30 | 0 | #3 merged |
| `reports/round-07-executor` | `c9328513f06c` | 2026-12-30 | 0 | #4 merged |
| `reports/round-08-executor` | `af03327012e1` | 2026-12-30 | 0 | #5 merged |
| `reports/round-09-executor` | `4cb28644669b` | 2026-12-30 | 0 | #6 merged |
