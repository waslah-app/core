# Branch triage log — WASLA organisation, 2027-01-02 (Task 5a)

Method: a blobless clone of each repository, `git fetch --prune`, then for every remote branch except `main`:
`git rev-list --count origin/main..origin/<branch>`. A branch is deleted **only** if that count is `0`, meaning every
commit is reachable from `main` and nothing is lost. The full 40-character head SHA is recorded (owner decision 2: full SHAs only, never short ones) so any branch can be restored with
`git push origin <sha>:refs/heads/<branch>`. Branches that are the head or base of an open PR were excluded (none
matched). Branches with commits ahead (Task 5b) are **not** touched here.

Measured `main` heads: core `9dc0744a799622cca45a070c5799216bb73f66fc` · trust `4dbb5f9e7e578e2ff4c2b2e72c056509d1ef096a` ·
move-pro `dd0d63364470854fe59e8ef1ade21d00919c0a13` · tools `5dd8af17baeae475d36a5296c8952e9804fdfb30` ·
wasla-evidence `fd25a350254926f5ca49986e00ec3530bf939873`. market: 0 zero-ahead branches (14 ahead).

Totals (FACT): core 104 · trust 78 · move-pro 88 · tools 44 · wasla-evidence 12 → **326**. The directive's figure of 230 was
measured earlier. The difference is branches created since then, and that wasla-evidence and tools are counted here.

Decision for every row: **delete** (count 0, no open PR).

## core (104 branches)

| Branch | Head | Last commit | Ahead of main | PR |
|---|---|---|---|---|
| `chore/consumer-pin-market-4a2c7f1c` | `da024725bf5d814b94123b2e5566688b7f134a12` | 2026-12-25 | 0 | #191 merged |
| `chore/consumer-pin-move-pro-20261226` | `f6d799b4a16674908d3dcfd1329ff176977fd629` | 2026-12-25 | 0 | #200 merged |
| `chore/consumer-pins-market-move-pro-20261224` | `d764ccad968bff5a7571ef9341403d3adecbcff3` | 2026-12-23 | 0 | #190 merged |
| `chore/consumer-pins-market-tools-20261223` | `3e51c06a61b609a5e4651b9cfdf3ee63f80ddbee` | 2026-12-23 | 0 | #188 merged |
| `chore/consumer-pins-move-pro-market-20261223b` | `b27cf3d7ead447065f02eb88877955231e818708` | 2026-12-23 | 0 | #189 merged |
| `chore/consumer-pins-trust-tools-20261225` | `e88bbdf70179050ce6fabebd527e5435527d1ab6` | 2026-12-25 | 0 | #199 merged |
| `chore/drop-move-pro-vendored-waiver-20261223` | `7a5da6b6163862dbf6d232ebdc224d4e19e8b5c5` | 2026-12-23 | 0 | #187 merged |
| `chore/m46-fix-test-count` | `714ce3d8abf13df5fe3a50e4a6ec93f8f500dfb4` | 2026-09-15 | 0 | #50 merged |
| `chore/pins-move-pro-trust-2026-12-24` | `bcadadd34d10cff775b40e80a4805393bb79aed2` | 2026-12-24 | 0 | #197 merged |
| `ci/apt-third-party-sources` | `7e8d340a35c4abab433739cb4e04594ba3e5c3d3` | 2026-12-14 | 0 | #137 merged |
| `ci/codeql` | `1c9b530336a6fe479e4ce3a432bab56d846cea9e` | 2026-12-26 | 0 | #202 merged |
| `ci/consumer-compat-market` | `37c1c92bf742375ae3ef5abe41d54ff9e60037c7` | 2026-12-10 | 0 | #95 merged |
| `ci/core-pins-round8` | `5c64aad36b8eb80356edd665d16df6f87c386ca0` | 2026-12-18 | 0 | #175 merged |
| `ci/host-bundle-port-holder-diagnostics` | `2adc0aa00c5445256fe92604503c8dbe1b54e9b2` | 2026-12-24 | 0 | #192 merged |
| `ci/integrity-1.2.2-step1` | `caca10d44312d4ce370612518cfff03adad72815` | 2026-12-10 | 0 | #101 merged |
| `ci/integrity-1.2.2-step2` | `f26bd5aafbe805bfbb4e463948580c4c60556055` | 2026-12-10 | 0 | #102 merged |
| `ci/merge-queue-step1` | `6cfae29c968bb5864861e819c08d18efd6d388b0` | 2026-12-19 | 0 | #155 merged |
| `ci/merge-queue-step2` | `cb8ce2ace500d1a2e12ac331df7ebb209eafc2fc` | 2026-12-19 | 0 | #156 merged |
| `ci/mirror-gcr-docker-hub-outage` | `62e7c9fd1b480b9c0968c13fd5a79069fa6d3980` | 2026-12-18 | 0 | #165 merged |
| `ci/pin-gate-workflows-actions-v7` | `c2cc620a3d7a242f926547111939bd5f54fd25bf` | 2026-12-10 | 0 | #96 merged |
| `ci/r4g1-approval-freshness` | `daf428f67633ff12e38469536e045705ce2bd177` | 2026-12-26 | 0 | #206 merged |
| `ci/upgrade-gate-workflows-actions-v7` | `c931ef4c338e864478d2b61de909768e1fac0930` | 2026-12-10 | 0 | #97 merged |
| `contracts/dec05-move-plans-planned` | `64ff2eaf2c3fa8423ab3f8d0b31e4e8a72fb7639` | 2026-12-15 | 0 | #145 merged |
| `contracts/move-pro-account-links-client` | `ed242587910a98cdb171235f5c67d54764ccd437` | 2026-12-12 | 0 | #110 merged |
| `contracts/registry-compat-gate` | `1d2854510add0eda0a3b830f9eae3c6f76f5cd80` | 2026-12-11 | 0 | #104 merged |
| `contracts/registry-followups-145-26` | `8ddf3e22127fb564ee2011331c73b75f4c6dd46e` | 2026-12-16 | 0 | #150 merged |
| `contracts/retire-adr0027-pin-waivers` | `9e802b3b36d7649f744656be2143e0f6f947896a` | 2026-12-12 | 0 | #109 merged |
| `core/review-fixes` | `f31cf784ab658e380e46b367c95ef0dc46e0b833` | 2026-12-11 | 0 | #106 merged |
| `dependabot/npm_and_yarn/types/node-26.6.11` | `f19661519ccd068aba4986899fd8c2e776b76697` | 2026-12-10 | 0 | #76 merged |
| `dependabot/npm_and_yarn/vitest-5.1.2` | `98cd397a76740971cf83e8f6d3e62125ce491953` | 2026-12-10 | 0 | #77 merged |
| `deps/pg-8.23.1-typescript-7` | `da5b22b9d687483fa89179bec82aebfc69c385ee` | 2026-12-10 | 0 | #98 merged |
| `docs/adr-0022-integration-through-core` | `e0064e8aeb73c4dc90541c5085eb4c936beeadf7` | 2026-12-03 | 0 | #55 merged |
| `docs/adr-0036-rls-db-contexts` | `3e163bc675750518cacb30d01df40346d149555f` | 2026-12-18 | 0 | #174 merged |
| `docs/backup-193-merged-status` | `465bf6c30acf7db32ae5a86f0dbc093fe8435058` | 2026-12-24 | 0 | #195 merged |
| `docs/codeql-triage-2026-12-26` | `c1f306ee0af82d63027017ed41b2fc0b63cc3d64` | 2026-12-26 | 0 | #205 merged |
| `docs/core-branch-inventory-20261226` | `d9e4d1caaf74e92f74bbb0b6450fb8ccd959cf7e` | 2026-12-25 | 0 | #201 merged |
| `docs/core-state-reverify-20261208` | `6765ca5597b4a70109b22ad652f7d8fe14e5f530` | 2026-12-08 | 0 | #90 merged |
| `docs/ecosystem-ownership-org-paths` | `00a2355349921c679dfb2b82f4fd20d8d6036f0b` | 2026-12-19 | 0 | #138 merged |
| `docs/g1-org-admins-measured` | `8bd8bf5146d1d81add380ed9d8bd1d263e211bab` | 2026-12-26 | 0 | #207 merged |
| `docs/g1-owner-account-confirmed` | `0fa4592a289119eff3837c22cabdb8e2f6c142a1` | 2026-12-27 | 0 | #208 merged |
| `docs/handover-audit-20261224` | `6e882ebea7adab5ed3745a660bdbcf30cc770272` | 2026-12-24 | 0 | #196 merged |
| `docs/hosting-readiness` | `3d02bcae1159d08e0c69ff2ad5fab6af551a1a02` | 2026-12-03 | 0 | #56 merged |
| `docs/hosting-target-owned-server-no-render` | `57ff3c366ab77d4287c7843aa9e7a1199e5dda8a` | 2026-12-19 | 0 | #158 merged |
| `docs/legacy-names-waslah-app` | `fb2adeecf9951effc5e8b70b7b0479233d88a6b1` | 2026-12-19 | 0 | #162 merged |
| `docs/move-repository-reference` | `b3cd763360c2830a089d980bbbd9b2871adc88db` | 2026-12-08 | 0 | #91 merged |
| `docs/owner-decisions-2026-12-26` | `536aced5c74f128b3f3c6f080a5cece0fb7feafb` | 2026-12-26 | 0 | #203 merged |
| `docs/ownership-matrix-finance-books` | `479dd776066fbc643a0574cbdf605f6caa356304` | 2026-12-12 | 0 | #111 merged |
| `docs/portability-capability-matrix` | `8f79e9fe5412bc73615bc316db6576a56924c6aa` | 2026-12-24 | 0 | #198 merged |
| `docs/roadmap-tool-registry` | `2959b6faee587f40e2c3cb3a7e435ce585506b7e` | 2026-12-09 | 0 | #93 merged |
| `docs/stage-0-architecture` | `adde723ef23423a8c1fda70a747c3cf05e33315c` | 2026-12-05 | 0 | #62 merged |
| `feat/account-link-basis-erasure` | `99b15131c77115add89b5b416f483827fd688cb6` | 2026-12-16 | 0 | #153 merged |
| `feat/finance-composition-root` | `308647d6f5ba1cc1235603a0500211306fb11e9f` | 2026-12-14 | 0 | #135 merged |
| `feat/finance-documents-payments` | `3c873f1a2cb48ec08e112598cdbfdcde47dd6ef9` | 2026-12-14 | 0 | #134 merged |
| `feat/geography-governorate-tier` | `e4996d3075f4ec56cf38788d32a5f0bf1056ae1e` | 2026-12-16 | 0 | #131 merged |
| `feat/identity-public-handle` | `7a409546a06201e7940b67ad1bb3b1e102f163ce` | 2026-11-29 | 0 | #54 merged |
| `feat/m46-oldest-age-gauges` | `2cd63bd8763386224cc99442d1fbb1cfd92f21fe` | 2026-09-15 | 0 | #48 merged |
| `feat/tool-registry-contract` | `d24f647f431cabf8bfcda51e28fe4ef443f17b63` | 2026-12-09 | 0 | #92 merged |
| `feat/tools-permissions` | `4d52286c67096fea6486a248be34319f0f4b5f02` | 2026-12-14 | 0 | #130 merged |
| `feat/trust-module` | `8621ae3a00f279f70c68fecece2048ef3f9837da` | 2026-12-04 | 0 | #60 merged |
| `feat/trust-network-export` | `14fb4dc224b95566d96fdc53f7ba443aeb3c3ea1` | 2026-12-26 | 0 | #204 merged |
| `fix/backup-b5-header-only-opacity` | `6898c2cd34ac30ac6e7f32a1d748a8672b814dfe` | 2026-12-30 | 0 | #218 merged |
| `fix/d01-per-product-channel-scope` | `f1ba4a65521a01a7f9060cc4b7d15a33cfb311db` | 2026-12-20 | 0 | #181 merged |
| `fix/deploy-image-digest-pins` | `530535165f1d23d30d33ac4f00264a9869696675` | 2026-12-18 | 0 | #167 merged |
| `fix/f-rl-1-network-ceiling` | `3d5c62d8be7c3833d72a837a65a6345393b16e72` | 2026-12-18 | 0 | #148 merged |
| `fix/f17-runtime-role-separation` | `97b0e2d8bfaf4ccf23460775cecaf9b8bb724cca` | 2026-12-17 | 0 | #149 merged |
| `fix/f17c-truncate-guard` | `6b4a646e1bc0de1a2f6d3b6a1bb1681e48f92f52` | 2026-12-18 | 0 | #147 merged |
| `fix/identity-first-contact-race` | `e1403b96a8d1df73011cedfec91e2dc47b2e480f` | 2026-12-16 | 0 | #151 merged |
| `fix/membership-role-ceiling` | `d1de0dd55397767bff6203b2fe12a4ea8c19a69c` | 2026-12-16 | 0 | #154 merged |
| `fix/platform-operator-surfaces` | `37fe9f9b2a6dbd90b05b8753823e4412d6bccdf0` | 2026-12-16 | 0 | #159 merged |
| `fix/registry-drop-move-pro-waiver` | `973e324da473908295e45678cbe3044059e0c284` | 2026-12-16 | 0 | #161 merged, #142 merged |
| `fix/registry-ignore-tools-plans-test` | `df640b41add8c463a4a369661de573da9571c285` | 2026-12-16 | 0 | #160 merged |
| `fix/registry-market-s18b-identities-test` | `198f050d6094aa4b2c9748eb83e53b705110fea6` | 2026-12-16 | 0 | #166 merged |
| `fix/registry-move-pro-63-refs` | `51b5899e64b8431dda787f9432b5b7828192344b` | 2026-12-16 | 0 | #164 merged |
| `fix/registry-move-pro-geography-regions` | `32fc4a3fb1f8158076cfd35828f21b656bc0edf0` | 2026-12-15 | 0 | #143 merged |
| `fix/registry-tools-34-fail-closed-test` | `d7030e65c670084798c62fb819c6c6c2f70d75cb` | 2026-12-17 | 0 | #170 merged |
| `fix/registry-trust-relay-resilience` | `9ee549667ebfe117c24e046114d4e9ca71e5db50` | 2026-12-14 | 0 | #140 merged |
| `fix/registry-x2-consumer-refs` | `fa69c58799a1b6656f80758ffd29548fec301cd2` | 2026-12-14 | 0 | #139 merged |
| `fix/remove-legacy-identity` | `2ce2bd4142603f54b28ad1838e4a1fbfaeafacb2` | 2026-12-19 | 0 | #179 merged |
| `fix/session-issue-role-ceiling` | `d5f85dba66339e1f676b9e121daa8f20eddb5a23` | 2026-12-16 | 0 | #163 merged |
| `fix/stack-tools-evidence-store-off` | `b9ccc0c2bf958e7e74245649fda4565ccf0050c0` | 2026-12-17 | 0 | #169 merged |
| `fix/trust-legacy-write-freeze-185` | `eb0883b06602b2faa2f30a01ac7293c1fca96dd2` | 2026-12-22 | 0 | #186 merged |
| `gate/doc-gate-integrity` | `7f03033d63af27ef635eaca8b779152e62e3d55b` | 2026-12-06 | 0 | #67 merged |
| `gate/verifier-anchor-step1` | `35bd88139eed8f6ce18579876fdcb09ca481be50` | 2026-12-08 | 0 | #87 merged |
| `gate/verifier-anchor-step1b` | `27a3e5bb773b87e01a9a9ea56a8dba8b04113528` | 2026-12-08 | 0 | #88 merged |
| `gate/verifier-anchor-step2` | `fc1a3b655cfdfe76940acaab7881b02a4652ed77` | 2026-12-08 | 0 | #89 merged |
| `gates/af-iso-02-retrigger-own-pr` | `9ed436dce06046daeee8f8f3d8f4096069a99008` | 2026-12-29 | 0 | #213 merged |
| `gates/approval-freshness-arrival-af-core-01` | `dacee075abf03bfdb6141ad0ac1112db2d126755` | 2026-12-29 | 0 | #211 merged |
| `gates/consumer-pins-2026-12-22` | `16d716edf6eb61747bdf7ea5d1731e965fb722c8` | 2026-12-22 | 0 | #184 merged |
| `gates/doc-gate-1.0.1-pins-step1` | `2b8c3dab35a94d5fe39cd822cdc6d3bfe0d6f342` | 2026-12-27 | 0 | #209 merged |
| `gates/doc-gate-1.1.0-pins-step1` | `241d7773aceaccf1aad3cd09320dde054d17e9ca` | 2026-12-30 | 0 | #215 merged |
| `gates/doc-gate-1.1.0-step2` | `4bf154c52e72cad1d0beafb8fa69de40ea8a83a2` | 2027-01-01 | 0 | #216 merged |
| `governance/alerts-register` | `608288a01270191c464327f3ea8ac6d0cfa86cd5` | 2026-12-07 | 0 | #82 merged |
| `hosting/close-h1-h4` | `ee102232bec616150b589c1b190757da7989e977` | 2026-12-04 | 0 | #57 merged |
| `hosting/pool-error-survival` | `c6a6e7e86c9294ed49d96e6895748097fd10eb21` | 2026-12-04 | 0 | #58 merged |
| `identity/account-links` | `b8fc6df91d89bfa3894fa48764b402d3a16b3e3a` | 2026-12-12 | 0 | #108 merged |
| `money/provider-payments` | `7d5e453c0c7845c748ce38568e3a59e8376fe81f` | 2026-12-11 | 0 | #105 merged |
| `registry/market-consumer-truth` | `8255bcbcfc009193236ea617bc3d9c7fc81d921b` | 2026-12-11 | 0 | #107 merged |
| `runtime/relay-workers` | `a3e68390b13ff2c2ad667b20d5ab79c1e43c0157` | 2026-12-04 | 0 | #61 merged |
| `sec/check-roadmap-option-refs` | `282c971fad1e8e9edd175f3aaf96f2fed61a4d17` | 2027-01-01 | 0 | #221 merged |
| `sec/codeql-contract-registry-escape` | `c24b6c4f2bb24f18b4b7efc788fbac0a4ea83e1c` | 2027-01-01 | 0 | #220 merged |
| `sec/rls-batch1-idempotency-key` | `a95436bff5a083f691acd2e3c6865ee256be30cb` | 2026-12-18 | 0 | #171 merged |
| `test/af-iso-02-shared` | `4bdc317927d3390f44161b1e65d93d56589dcab6` | 2026-12-28 | 0 | #214 closed |
| `test/af-prearrival-211` | `1888db5d9b6ce30e8192b36edfd8367e8d126f3e` | 2026-12-28 | 0 | — |
| `test/identity-register-race-carryover` | `95eba066da43c387be3862288d832879509e8e87` | 2026-12-18 | 0 | #157 merged |

## trust (78 branches)

| Branch | Head | Last commit | Ahead of main | PR |
|---|---|---|---|---|
| `chore/core-pin-52f296a4` | `cf89bbb800196ae46a5dcc32a862c98109cadf0b` | 2026-12-20 | 0 | #115 merged |
| `chore/core-pin-da9e2c5e` | `7c1ed7ef77c8efc849c7d685d4f85320fbb3264a` | 2026-12-26 | 0 | #125 merged |
| `chore/core-pin-e5b93e68` | `fb1d2072ddf53e37c322dbb469b0e8f6948016c9` | 2026-12-26 | 0 | #131 merged |
| `chore/workflow-pin-84f073a4` | `5779b78e52faa9af1c2353417e355b934eb7ed05` | 2026-12-19 | 0 | #116 merged |
| `ci/codeql` | `c8019889f76b9fb4883c4805ce331de6c5025d94` | 2026-12-26 | 0 | #126 merged |
| `ci/core-pin-709c6b0` | `65589672a7783a963200c9f956776d995ade3ef3` | 2026-12-12 | 0 | #65 merged |
| `ci/core-pin-d329b7d-step2` | `17d70b98bb03d265d35089475ba17673d2d52031` | 2026-12-11 | 0 | #61 merged |
| `ci/doc-gate-concurrency-per-sha-129` | `6277bdb59b22bfdff6d24a0be4d1a332943aadbf` | 2026-12-27 | 0 | #134 merged |
| `ci/doc-gate-engine-1.1.0-step1` | `f64c56f89f48131dbb51c3f100607e7e4a6c56ba` | 2027-01-01 | 0 | #150 merged |
| `ci/f07c-pins-step1` | `21dc8bebe8171ac59bab5c16e85fc56afa2318a7` | 2026-12-16 | 0 | #91 merged |
| `ci/f07c-slugs-step2` | `816310bcda0c0c89446099cbd9fbe60999571387` | 2026-12-17 | 0 | #99 merged |
| `ci/f2-move-pro-canonical-step1` | `dd4b55c4abcfa5ec27f8e50d204b3a9fd4b4e0de` | 2026-12-24 | 0 | #121 merged |
| `ci/f2-move-pro-canonical-step2` | `de798ca27f4887a4514572f8a5f5133195f3801b` | 2026-12-24 | 0 | #122 merged |
| `ci/integrity-1.2.1-step2` | `af08074f8730ac74945b12f6bc311d6b8563ed80` | 2026-12-10 | 0 | #52 merged |
| `ci/integrity-1.2.2-step1` | `56702a2a1d782ced0b69bfac1a142b040ac0481b` | 2026-12-10 | 0 | #53 merged |
| `ci/integrity-1.2.2-step2` | `f5c8568ca50043a8481bf2b65a7f3f3e4efaa38f` | 2026-12-10 | 0 | #54 merged |
| `ci/merge-queue-step1` | `7cb8b2e2278ae787df820099c6fa201e2654d6fb` | 2026-12-16 | 0 | #96 merged |
| `ci/merge-queue-step2` | `b689087a0272a55726cc1da8e6a8cac937552d47` | 2026-12-16 | 0 | #97 merged |
| `ci/pin-gate-workflows-actions-v7` | `59235deb6d6a24a27a4d6cb30bc8b49deba4f412` | 2026-12-10 | 0 | #47 merged |
| `ci/trust-public-perms-pins-step1` | `23440301bfb6e0656a86de8617ec1a454e04f0e9` | 2026-12-12 | 0 | #67 merged |
| `ci/upgrade-gate-workflows-actions-v7` | `15c567c7128b353935b50626047873ca772ed4f5` | 2026-12-10 | 0 | #48 merged |
| `ci/xpin02-core-pin-freshness-warn` | `3e37e180ddac3bbb482295bcf2d17142723cc160` | 2026-12-26 | 0 | #132 merged |
| `dependabot/npm_and_yarn/npm-minor-patch-250b6f28d2` | `9d667e552df22f0a77c21dc9797d8ab1e33b85fd` | 2026-12-14 | 0 | #87 merged |
| `dependabot/npm_and_yarn/npm-minor-patch-4c24e1076e` | `7e9c7a01e912230b6ed2fb6eedba9b919020363b` | 2026-12-22 | 0 | #117 merged |
| `deps/types-node-track-runtime` | `b954fd7a3c6b4cac68cf079a8c0a9d9971d339c8` | 2026-12-14 | 0 | #89 merged |
| `docs/codeql-triage-2027-01-01` | `3e2ddfb7ab28b86fa516f296f55496ace544b091` | 2027-01-01 | 0 | #149 merged |
| `docs/execution-state-notice-20261224` | `8307842956b340addde7792b13824dffe78d0247` | 2026-12-24 | 0 | #120 merged |
| `docs/f13-erasure-open-items` | `d419503fee22f6264c4f84b5d27a63cf387027f6` | 2026-12-16 | 0 | #94 merged |
| `docs/identity-adr-state-triage` | `b6a92326ac240687b594d362b8896c01c1010a2a` | 2026-12-12 | 0 | #66 merged |
| `docs/owner-decisions-2026-12-26` | `6bd7615807dd9699c984865a666af97a1cc29d27` | 2026-12-27 | 0 | #127 merged |
| `docs/owner-decisions-d01-d06` | `df4fc4e94d41f5ec69e0d555f5256256084570da` | 2026-12-19 | 0 | #114 merged |
| `docs/owner-decisions-uxxxug-wording` | `4beb6f441662161a59bbd3f6ec610c0c63317e36` | 2026-12-27 | 0 | #135 merged |
| `docs/trust-ownership-migration-plan` | `73bbf0acc6ab5c5f2661e5bbe945ca12caf4d4cb` | 2026-12-14 | 0 | #86 merged |
| `feat/admin-outbox-status` | `0fea73f8c659b35ffbbbdf93e1233fd9e695fc88` | 2026-12-13 | 0 | #83 merged |
| `feat/core-erasure-party` | `333a0dd4e68fdae5160477a1085b212747405366` | 2026-12-19 | 0 | #100 merged |
| `feat/tr-7-core-identity-consumer` | `e38abe6cfbffe0c5d93dfd6a648bad943f4713dd` | 2026-12-11 | 0 | #59 merged |
| `feat/trust-network-import` | `8d8c2c8beb1346d11090312176f2245899050079` | 2026-12-26 | 0 | #128 merged |
| `fix/codeql-3-4-core-live-origin-form` | `526f2733883179c5a09a8cb99aeb165ba0866c6b` | 2026-12-27 | 0 | #137 merged |
| `fix/contact-erasure-f13` | `482d56b5209ef85b1476c5cb95c2e63acec8b229` | 2026-12-15 | 0 | #90 merged |
| `fix/drift-missing-root-message` | `b733ab49781ade024013b6f62b751c47ed60c5b6` | 2026-12-24 | 0 | #123 merged |
| `fix/export-identity-verification` | `4fb9a3ac6ac340f53df271f6bff84b352d28c37e` | 2026-12-11 | 0 | #63 merged |
| `fix/http-pool-error-handler` | `e63005c0541160b20a5f4a34a2d7cfa01113f725` | 2026-12-18 | 0 | #108 merged |
| `fix/login-lockout-per-client` | `4473c1be557f612b0e9e2e5224e6ff511b5f92f0` | 2026-12-18 | 0 | #106 merged |
| `fix/otp-tiered-limits-f16` | `fffdaa5419e0fd9f4dbd62639ef2eea7ab8933fa` | 2026-12-17 | 0 | #92 merged |
| `fix/retire-legacy-id-retained-reason` | `61f2a0e6190db8cf7496385a2c1479304ffef0dd` | 2026-12-19 | 0 | #113 merged |
| `fix/suspension-revokes-sessions` | `12ccaf318ae959c84e9d0fa5f4037518bf8b25a1` | 2026-12-17 | 0 | #103 merged |
| `fix/tr8-blocked-attempt-policy` | `e9000a2b475588c81287b32fc2f5f63e04ba66c9` | 2026-12-14 | 0 | #84 merged |
| `gate/verifier-anchor-step1` | `9cab7f30429653915a0862d35c9ef63e70f6182d` | 2026-12-08 | 0 | #38 merged |
| `gate/verifier-anchor-step1b` | `b27181ac5c25b649bcb5fee2f07ae3cd3e58e182` | 2026-12-08 | 0 | #39 merged |
| `gate/verifier-anchor-step2` | `e02572d57514daab553f9539a10a4776c024bdfc` | 2026-12-08 | 0 | #40 merged |
| `gates/af-iso-02-retrigger-own-pr` | `10521f344272c24e6e8d4ec2975cf3ebb5298ba4` | 2026-12-28 | 0 | #140 merged |
| `gates/approval-freshness-arrival-to-pr` | `16c4876c4a7930f98e7484e14f3e9c5648862814` | 2027-01-01 | 0 | #139 merged |
| `gates/approval-freshness-port-p1-1` | `c3dd20ad33ae1378210f65d946dc66a52a72d422` | 2026-12-27 | 0 | #138 merged |
| `gates/ci-contexts-source` | `d90d2698d9d84c826a963d497e51dde930432ff9` | 2026-12-29 | 0 | #145 merged |
| `gates/ci-contexts-source-pins` | `fb59eeb1409f982fac0c37573c053e007f0f57f6` | 2026-12-29 | 0 | #144 merged |
| `gates/ci-pin-core-38d4275` | `87213aee6190d5beb878f72793fe1ba9017a4b36` | 2026-12-16 | 0 | #101 merged |
| `gates/ci-pins-107` | `5aaa9388429329c91008e19234e796f10c81ca0e` | 2026-12-19 | 0 | #109 merged |
| `gates/ci-pins-combined-97-99-100` | `5672cdc0d0e43cb85b24143697b4b098d4da8519` | 2026-12-16 | 0 | #102 merged |
| `gates/core-pin-709c6b0-step1` | `6d8b8586341cd574cb2a0bb9673772a1aae2ecc5` | 2026-12-12 | 0 | #64 merged |
| `gates/core-pin-d329b7d-step1` | `3353544e535567d4d4a0a0077455ae9daf763ae3` | 2026-12-11 | 0 | #60 merged |
| `gates/doc-gate-pin-129-step1` | `a98e156a1b4fd384762bfd1bc0cee4bbfdd5271c` | 2026-12-27 | 0 | #133 merged |
| `gates/drift-in-ci` | `c904a5124b880940f7022960cc5369e39d4c7cef` | 2026-12-07 | 0 | #26 merged |
| `gates/pins-private-repo-auth` | `7219b1ed5028366b9a81581290dcd85a9dd692b7` | 2026-12-07 | 0 | #22 merged |
| `gates/pins-statuses-permission` | `8c449a28845994ec8c61107441bf702497887e52` | 2026-12-07 | 0 | #24 merged |
| `gates/pre-approve-ci-core-pin-da9e2c5e` | `e12cd28ec7f7678a21613f442596ff66a7ce9a7d` | 2026-12-25 | 0 | #124 merged |
| `gates/pre-approve-ci-core-pin-e5b93e68` | `f81747572b22ff5193361b38e2302167335c858e` | 2026-12-26 | 0 | #130 merged |
| `gates/private-repo-auth-workflow` | `339b07f758755bd3fb6a8c4c9afbd5c3043812ef` | 2026-12-07 | 0 | #23 merged |
| `gates/schema-drift-stage2` | `ad62ae1cbeae37792208926e85ed6a3ea3d52387` | 2026-12-07 | 0 | #20 merged |
| `gates/statuses-permission` | `48a7904e5aa49e1a476efb6b005700cc47d8ab76` | 2026-12-07 | 0 | #25 merged |
| `gates/verifier-1.5.0-code` | `cd7ba2ef2328d3ede907469e8f9c176dd9c7d924` | 2026-12-30 | 0 | #147 merged |
| `gates/verifier-1.5.0-pins` | `145ca701ec1b2610e8093606f112f273514a1a28` | 2026-12-30 | 0 | #146 merged |
| `gov/codeowners-xuuux-voox` | `fe3040df76f73fc310297884ec8c3dbf58bc6ab3` | 2026-12-15 | 0 | #93 merged |
| `rebuild/trust-public-perms` | `b5ee850b772f1ba56935527fbdaab689c62738ed` | 2026-12-12 | 0 | #68 merged |
| `sec/runtime-role-separation` | `8d132301c781ab218df99832e8b524ce4528f748` | 2026-12-16 | 0 | #98 merged |
| `test/core-live-bearer` | `1ed3ce988f7dccba08763ae5e6d0eed565cde5e8` | 2026-12-10 | 0 | #49 merged |
| `test/issue-36-device-a11y-v2` | `c02795614b72ccc01348cb38fddb7351bf11e00d` | 2026-12-11 | 0 | #62 merged |
| `test/outbox-relay-resilience` | `129f10d7f88c0bd36f0af8b3c7de3178f546e9a8` | 2026-12-14 | 0 | #85 merged |
| `test/queue-evidence-assertion` | `cbbc551966f9342665b3bb43c1ce6331da4ebe63` | 2026-12-19 | 0 | #95 merged |

## move-pro (88 branches)

| Branch | Head | Last commit | Ahead of main | PR |
|---|---|---|---|---|
| `chore/core-pin-52f296a4` | `c5e7a13e4285a59576e501a9f47d03955ee12fb9` | 2026-12-20 | 0 | #96 merged |
| `chore/core-pin-a75c3d61-20261223` | `0d07d09cdb8bcdaf1bda765a8af80bf335ea89c5` | 2026-12-23 | 0 | #103 merged |
| `chore/core-pin-da9e2c5e-20261226` | `2f1408068218dbd35f997676a57152d197237f29` | 2026-12-25 | 0 | #113 merged |
| `ci/af-iso-02-retrigger-port` | `0902b6068055a1d32f4cc483b2d0194a43bda6dd` | 2027-01-01 | 0 | #136 merged |
| `ci/artifact-actions-v7-v8` | `edd6460ffc7fd24f0089857183a8bf523f9271f9` | 2026-12-10 | 0 | #45 merged |
| `ci/codeql-20261226` | `fe6d289621b425c91e7cb1e19d60985ae3e16025` | 2026-12-26 | 0 | #114 merged |
| `ci/core-clone-canonical-slug-20261224` | `1cfc7d5d9962674d68382ed038e75b0ef9c078fe` | 2026-12-24 | 0 | #107 merged |
| `ci/dependabot-lockfile-ignore-scripts-20261225` | `16b898c6168bde81165af5826ee32f1efe4f92c0` | 2026-12-25 | 0 | #108 merged |
| `ci/dhc02-download-hash-check` | `2a90e298d91e509e09275a599d8f0318c130f3f4` | 2026-12-29 | 0 | #134 merged |
| `ci/dhc03-download-hash-check` | `d2d13c01eba48f25423170929f9f5f6883ef6ba5` | 2026-12-29 | 0 | #135 merged |
| `ci/doc-gate-engine-1.1.0-step1` | `05bc13869a7c952687f52d9eafceb738e648f810` | 2027-01-01 | 0 | #142 merged |
| `ci/f007g-download-hash-check` | `0745d78f6b59fe641f29422b1ab33dbfa49e6a48` | 2026-12-29 | 0 | #133 merged |
| `ci/integrity-1.2.2-step1` | `832e14a078504f51f0354e379d1288980cda9d37` | 2026-12-10 | 0 | #43 merged |
| `ci/integrity-1.2.2-step2` | `0c1e1ae4b817fcf2eb96031d76d13b1a43768583` | 2026-12-10 | 0 | #44 merged |
| `ci/merge-queue-step1` | `d1be899890825f7b42138493182ff41456e7a349` | 2026-12-19 | 0 | #77 merged |
| `ci/merge-queue-step2` | `96ba86fc2087ca258d25612a9c110f63178999ce` | 2026-12-19 | 0 | #78 merged |
| `ci/mirror-gcr-docker-hub-outage` | `09c8bc9a6c74ffd87bb30830068bad7dbc9e06bd` | 2026-12-18 | 0 | #89 merged |
| `ci/pin-gate-workflows-actions-v7` | `d8b0672f5d3698c5f99276e50a753059ace7821a` | 2026-12-10 | 0 | #39 merged |
| `ci/pin-integrity-1.2.1-step1` | `58820d24369d9c865e95e4427e397060b71586ee` | 2026-12-10 | 0 | #42 merged |
| `ci/workflow-permissions-push-header-20261225` | `5d0452273d6c3efca1045e9c74d9f20fdc22906e` | 2026-12-25 | 0 | #109 merged |
| `ci/xpin02-core-pin-freshness-warn` | `6b6ef66377f3585911895d748b42534cba0a317d` | 2026-12-27 | 0 | #122 merged |
| `contracts/core-v1-account-links` | `4cfb6240f8f4e7a5fe82275bdd5eb544bdf59c54` | 2026-12-12 | 0 | #53 merged |
| `core-integration/o9-resume` | `4cab73f37f275f985d4b596a3f7495ee1318651e` | 2026-12-12 | 0 | #54 merged |
| `dependabot/docker/docker/upstash-rest-shim/oven/bun-1.5.0` | `29ddc1c4cfcb55705464d07e10041c2064135a2f` | 2026-12-22 | 0 | #99 merged |
| `dependabot/npm_and_yarn/apps/miniapp/preact-render-to-string-6.8.4` | `3e8bbf6a541f5b8c70ebee1111b642aec49b7345` | 2026-12-14 | 0 | #65 merged |
| `deps/bun-1-4-5-deferrals` | `09a058c44c1ce805368874f467721e4453a1ebde` | 2026-12-11 | 0 | #52 merged |
| `deps/defer-preact-11-measured` | `b0a06a2a18cc91b498eb738f47c4f985e37226a5` | 2026-12-10 | 0 | #47 merged |
| `deps/hono-4.13.26-20261225` | `b71e165ba4679288da5fa6b53d340f963ed0839d` | 2026-12-25 | 0 | #110 merged |
| `deps/package-lock-resync-20261226` | `ddf99d3fd3e69fdb521a2c86773ba0851016b5c6` | 2026-12-25 | 0 | #111 merged |
| `deps/patch-render-to-string-bun` | `1858ca3d5142e0b38c840be9a8fe7ab8d7f0486d` | 2026-12-10 | 0 | #46 merged |
| `deps/ws-8.23.4-advisories` | `50508921d1a7872e7af0647c271a448a2ad037d1` | 2027-01-01 | 0 | #139 merged |
| `docs/af-isolation-attribution` | `a3561062fb391063479b1b707d3fa6fbd5c1db4a` | 2026-12-28 | 0 | #128 merged |
| `docs/codeql-triage-20261226` | `207776a6acc1d214ad8cb8cab7f76e02ea3cb05d` | 2026-12-27 | 0 | #115 merged |
| `docs/codeql-triage-37-row-correction` | `2be41337f56bd5e899499cce0fe28fe3f4c1c337` | 2026-12-27 | 0 | #125 merged |
| `docs/d02-legacy-move-erasure-adr` | `be7fe09cd49fc2a61a0eb9698df11eece2d4bc45` | 2026-12-19 | 0 | #95 merged |
| `docs/dependabot-npm-patch-finding` | `f118bc7b837f618750602e0baf19fdae36ebefbb` | 2026-12-10 | 0 | #48 merged |
| `docs/identity-provider-options-adr0164-superseded-101` | `9b19d451d9d1bd7803bdf782948c2b93b7a862d6` | 2026-12-23 | 0 | #102 merged |
| `docs/neutral-jafucho-wording-20261223` | `2f1216e4f8ad1b5ce1dde13116f11759fb8dcd9e` | 2026-12-23 | 0 | #106 merged |
| `docs/prd-004-007-retired-infra-audit-20261223` | `570b03ad5e98c72cfd06a1fdd7e137ee43247e3b` | 2026-12-23 | 0 | #104 merged |
| `docs/prd-gate-retired-infra-evidence-20261222` | `fdfca515528b35dba4d2c6fc0d0d904154648473` | 2026-12-22 | 0 | #100 merged |
| `docs/status-production-rows-audit-20261223` | `2baa2fe9f4f78785ba16dcec005b8bd7298c314a` | 2026-12-23 | 0 | #105 merged |
| `docs/system-state-freshness-20261227` | `1c4fe751442dc64da25b36d99f63e2f5fcb9ebf5` | 2026-12-27 | 0 | #124 merged |
| `docs/wr-94-branch-triage-inventory-20261226` | `33a16cf67ef7066fbe1e9d8826c43629749a7510` | 2026-12-25 | 0 | #112 merged |
| `feat/provider-refunds` | `d25559f4ae302608aaf9a35039ba8a93279b6c7b` | 2026-12-11 | 0 | #51 merged |
| `feat/wr-87-core-erasure-path` | `4829495a69721f5864fbacb37586523844533946` | 2026-12-17 | 0 | #81 merged |
| `feat/wr-88-core-geography-link` | `569902e85ed6373eed17673a5ec99871dd45269e` | 2026-12-15 | 0 | #62 merged |
| `feat/wr-91-provider-subscriptions` | `6f38361ef042256cfd7d36eb6474b24ae6711530` | 2026-12-16 | 0 | #64 merged |
| `fix/codeql-45-50-capacity-evidence-dir` | `7dff6e7bd68ff882a36ecf2830c8b23f0df3dc21` | 2026-12-27 | 0 | #121 merged |
| `fix/codeql-52-local-storage-perms` | `a66db49d7133aa070c1bce7112fcfa99781e7d1d` | 2026-12-27 | 0 | #119 merged |
| `fix/codeql-53-run-manifest-private-write` | `ea801f518c46863d4535b2cf2fbaea76f98be2c7` | 2027-01-01 | 0 | #140 merged |
| `fix/codeql-55-truncate-race` | `132b9ed30cb2cae9f92e6cb17984a8852c56f7e0` | 2026-12-26 | 0 | #123 merged |
| `fix/codeql-offsite-tarslip` | `d1269100fdbc6ebdbf9ed8cc415c0cd2ac403e02` | 2026-12-26 | 0 | #117 merged |
| `fix/codeql-workflow-permissions` | `e4523aa543f58cd06fab85fa5693f5e16d112f62` | 2026-12-26 | 0 | #116 merged |
| `fix/d8-test-city-residue` | `dd15eda8528a4daee8e129f542bb3ca6bcf48e0e` | 2026-12-10 | 0 | #41 merged |
| `fix/f-mp-rt-1-silent-transport` | `42ce6a073ce617e4e4a14aa2c6b61be585a5e583` | 2026-12-19 | 0 | #74 merged |
| `fix/f007-age-sha256` | `1ae80152059dd397b480c7bfc3db44a57f99a5ba` | 2026-12-28 | 0 | #131 merged |
| `fix/find-offering-lapsed-holds` | `d9fb7958c400031ec92de98b5b00544b73018d45` | 2026-12-14 | 0 | #68 merged |
| `fix/integration-city-leak-guard` | `56815af33dc1bccd8a2931d6b784e4ea7f49b634` | 2026-12-16 | 0 | #86 merged |
| `fix/load01m-test-unique-fetch-counter` | `9fb0043cdd06429f6ac98e052aa9a0822a9eb115` | 2026-12-16 | 0 | #88 merged |
| `fix/offsite-extract-dup-atomic` | `7a8f8deb0f806dccbc6a6db53cf9c1f5bb7d8ff7` | 2026-12-26 | 0 | #118 merged |
| `fix/payments-sandbox-only` | `7619d787d367e531c10969ea2747ede3c34664f9` | 2026-12-17 | 0 | #80 merged |
| `fix/r5-s1-shim-token-required` | `fd24b6d77fa3e24762570b3dad5de8cb96cad11a` | 2026-12-27 | 0 | #120 merged |
| `fix/remove-legacy-identity-link` | `54635f523e7e38e73e853e1c7a92332fa0f4fb80` | 2026-12-19 | 0 | #93 merged |
| `fix/revendor-core-openapi-tools-access` | `8a27f4957cd9d316746796f03e2b22260bf45ec5` | 2026-12-14 | 0 | #69 merged |
| `fix/revendor-core-v1-38d4275` | `94d2a1d51a3b2ce5580ae16dfd90a6f07b6cc5fb` | 2026-12-16 | 0 | #83 merged |
| `fix/revendor-core-v1-identity-read` | `f5011e400c298f7d04aec31c808df5e6abff87b6` | 2026-12-10 | 0 | #40 merged |
| `fix/revendor-outbound-delivery-eb905ab` | `85166db96ea4991958ebb1e09d1b4ef17e2b07c3` | 2026-12-16 | 0 | #82 merged |
| `fix/sc-pg-01-pgdg-key-fingerprint` | `b89b422d75549524b009f03499767914af009391` | 2026-12-29 | 0 | #132 merged |
| `fix/wr-91-start-subscription-advisory-lock` | `7206f3705f8c802f4cbae2a40d210d445d2c34ef` | 2026-12-16 | 0 | #79 merged |
| `fix/wr62-restrict-sqlstate-pg18` | `79635b7c921b92b2a238e0a4900cbfa15654eb53` | 2026-12-15 | 0 | #70 merged |
| `fix/wr62-version-read-fails-loudly` | `497df775b3bff3e19bdad956868920567774df2f` | 2026-12-16 | 0 | #75 merged |
| `gate/verifier-anchor-step1` | `91f5896553a5ede5a7442b19ffc39c0f0cd88b03` | 2026-12-08 | 0 | #33 merged |
| `gate/verifier-anchor-step1b` | `de661d4f4ece97e64461e1cddc19c6f65ba39779` | 2026-12-08 | 0 | #35 merged |
| `gate/verifier-anchor-step2` | `7cba1c8f956c59965faa44268fa016f490b84eaa` | 2026-12-08 | 0 | #36 merged |
| `gates/approval-freshness-arrival-to-pr` | `de16d9d62c03d429cb8717e553bd8a942ebd70f1` | 2026-12-28 | 0 | #127 merged |
| `gates/approval-freshness-port-p1-1` | `a3658cb4e17db12cc196f934ac76d70c9e8aecb1` | 2026-12-27 | 0 | #126 merged |
| `gates/f07-pin-waslah-core-refs` | `a41ed961852e04062d6df981424e0cfdaf9af172` | 2026-12-16 | 0 | #71 merged |
| `gov/codeowners-xuuux-voox` | `1e01510650f900cea781136f05992da6a544fe6f` | 2026-12-15 | 0 | #72 merged |
| `governance/dec-26-owner-directive-naming` | `50606b8c2a9922f9ab07f0c7f7ec80e80a83e1e6` | 2026-12-12 | 0 | #55 merged |
| `ops/retire-render-blueprint` | `ce9cd284d4a079505750e469a900a2e606099a13` | 2026-12-19 | 0 | #84 merged |
| `sec/deploy-image-digest-pins` | `a314fcf2ae168b583c2be6ba7cf4c0dc866483e6` | 2026-12-17 | 0 | #90 merged |
| `sec/f-rls-4-anon-truncate-surface` | `11750811759e50f89eef39256feda9a8f102cebc` | 2026-12-18 | 0 | #73 merged |
| `sec/git-helpers-option-refs` | `b4277ae2aea5fe0c2daf2eb2798d993104a688ca` | 2027-01-01 | 0 | #141 merged |
| `sec/sec-15-vite-8-3-7` | `a6f2d457018095070b5e5db24a8a2f089bbaa638` | 2026-12-16 | 0 | #87 merged |
| `test/unsubscribed-negotiation-stage-timing` | `a6b93fe46d42c76bc538ae3c15e33f477e35b54f` | 2026-12-30 | 0 | #138 merged |
| `wr-87-core-link` | `796a3cfc0ad05bbb42085aa5078244aaac7169b1` | 2026-12-16 | 0 | #63 merged |
| `wr-96-real-resource-bookings` | `d42d2b3c9f5d3695f1dbfef19a58606d6d4edd34` | 2026-12-14 | 0 | #66 merged |
| `wr-97-booking-hold-expiry` | `eb280a754ad1554e4d84bd5dbb67c2b14356122c` | 2026-12-14 | 0 | #67 merged |

## tools (44 branches)

| Branch | Head | Last commit | Ahead of main | PR |
|---|---|---|---|---|
| `chore/core-pin-ebfad787` | `bb73b97db8befc3f0f3ae36c6bfafc580c50b55e` | 2026-12-15 | 0 | #26 merged |
| `ci/codeql` | `c63c4e27c680c5fec3cb623869e0c8e4abceff2b` | 2026-12-26 | 0 | #58 merged |
| `ci/merge-group-trigger` | `ae76c86c4addbaa090b23b6c5154a11ca52afb23` | 2026-12-16 | 0 | #32 merged |
| `dependabot/npm_and_yarn/vitest-5.1.2` | `d34e515d5a6b7d47443866c6753beeb6ae17ed54` | 2026-12-10 | 0 | #10 merged |
| `deps/typescript-7` | `41118787a95eb209eb8535278aa9d2faada68e97` | 2026-12-10 | 0 | #12 merged |
| `docs/af-isolation-attribution` | `dda650075e5025c6ae10c6242c6c3c8895f057c4` | 2026-12-28 | 0 | #65 merged |
| `docs/codeql-triage-2026-12-26` | `2a67b7c5aa13886b6e7cb748be085451e53f22f5` | 2026-12-27 | 0 | #59 merged |
| `docs/openapi-control-plane` | `0cfebff8a63b4154497558f801eaf3baae36522a` | 2026-12-24 | 0 | #54 merged |
| `docs/risk-t15-firecracker-guest-seccomp` | `14bf674e338e672f3cf67ba6cd30ce69ab42ffff` | 2026-12-18 | 0 | #41 merged |
| `docs/server-route-table-scopes-54-I2` | `bf79ee7c4e807b4bf35d348b093d6205d6f48a2f` | 2026-12-25 | 0 | #56 merged |
| `docs/test-count` | `b2d42580b1992e39d322d02cacc289d09774e97a` | 2026-12-11 | 0 | #17 merged |
| `feat/control-plane` | `53132d4abd1adff94e3622eb5193fea76fd638f3` | 2026-12-13 | 0 | #22 merged |
| `feat/control-plane-image` | `1bf306291ffe37b298360967f08e71ffc3f82830` | 2026-12-18 | 0 | #40 merged |
| `feat/evidence-store-dual-destination` | `2af1c0d1643ee12f18466d388a0536120bae460b` | 2026-12-17 | 0 | #33 merged |
| `feat/scoped-consumer-credentials` | `7a62efab7349b7f0c87e06d94b4cc76eb1c5339d` | 2026-12-24 | 0 | #53 merged |
| `fix/audit-recovery-scans-whole-tail` | `8bde232a8e38757247d7b027fa5dd81e46dd9c22` | 2026-12-16 | 0 | #31 merged |
| `fix/codeql-3-health-probe-race` | `edc4baf5e517ec69e32172aa58c329e8752a0588` | 2026-12-26 | 0 | #61 merged |
| `fix/codeql-4-probe-digest-race` | `43602ad36a861a27df4ecbf88e39e3e3f3d193df` | 2026-12-26 | 0 | #60 merged |
| `fix/codeql-8-tool-artifact-mode` | `3448a93975af2a4149f5abc5a9d7afb461ec4072` | 2026-12-26 | 0 | #62 merged |
| `fix/consumer-owner-scoped-reads` | `cc72e5f915135ada1b0a88a7f835e7ffc76aa45d` | 2026-12-24 | 0 | #55 merged |
| `fix/control-plane-approval-digest-wal-audit` | `6c6817615abce53241b4c514466d1b99177cfd93` | 2026-12-13 | 0 | #23 merged |
| `fix/evidence-chain-v2-f18` | `daa50ca0a9f1fff5bab02437710c851d1301f3a9` | 2026-12-16 | 0 | #27 merged |
| `fix/guest-tool-seccomp` | `8468f73b02bc48d6c01058b6656e6d373c30bbaa` | 2026-12-18 | 0 | #42 merged |
| `fix/http-handler-crash-on-malformed-target` | `fd544d4a9dd1498a9cbd7c9731531b51fced0047` | 2026-12-16 | 0 | #29 merged |
| `fix/node26-image-and-ci` | `785e4d260530ac807099dc017697d4398028b406` | 2026-12-19 | 0 | #46 merged |
| `fix/production-fail-closed-preflight` | `21d247ee85a97032b189860c8f0db4fcb8606b66` | 2026-12-17 | 0 | #34 merged |
| `fix/rate-limit-per-credential-54-I3` | `c6bc2ededdb1d9014bf90e12279ff51d7f08ec7b` | 2026-12-25 | 0 | #57 merged |
| `fix/risk-register-unique-ids` | `c2135639c2bf8b3cf5c61c4dacc8d688ee9f522c` | 2026-12-16 | 0 | #30 merged |
| `fix/runner-client-refuses-redirects` | `0a33164077eb4f76c440095aba39badd8fa63f77` | 2026-12-19 | 0 | #48 merged |
| `fix/runner-degraded-mode-threads-51` | `b7ed07f02d32dc9779fd3ee590cc6ae7fd3e735c` | 2026-12-22 | 0 | #52 merged |
| `fix/runner-digest-before-exec` | `eb9c2b5cfba7bb44fc9e780af679ce608bb190c3` | 2026-12-10 | 0 | #2 merged |
| `fix/runner-url-transport` | `86b18f9c3344f1dc4a1ff4ac5420e829acf04b47` | 2026-12-18 | 0 | #43 merged |
| `fix/seccomp-closed-tail` | `d479ca083c4e8e160db6f3d9ac935e16ee7ef427` | 2026-12-18 | 0 | #39 merged |
| `fix/transition-actor-from-core-principal` | `92c4a97158a22caf7e265ffca037cd94e8622589` | 2026-12-17 | 0 | #36 merged |
| `gates/af-iso-02-retrigger-own-pr` | `54bf56cb338a6975cc868d945f1904781c7bbd47` | 2026-12-28 | 0 | #67 merged |
| `gates/approval-freshness-arrival-to-pr` | `5fd923f33e25a4015ea3532ba3bd9fb588fa5563` | 2026-12-28 | 0 | #64 merged |
| `gates/approval-freshness-port-p1-1` | `ac85475d52b0d2a743ac8dc3880c4e5787eacbd3` | 2026-12-27 | 0 | #63 merged |
| `gov/codeowners-xuuux-voox` | `392b978df06a69c438f682d2981cd433d502fa4a` | 2026-12-15 | 0 | #28 merged |
| `security/core-identity-binding` | `df7bfc80a89b11762f339ece587fc100eb162845` | 2026-12-11 | 0 | #16 merged |
| `security/node26-iomax` | `66978ff5cd696048ed84e77955a8b2b45a247e3b` | 2026-12-11 | 0 | #18 merged |
| `security/runner-tiers-seccomp-cgroup-egress` | `a45149b420c763dd2210579077fc0fbf5fd46410` | 2026-12-11 | 0 | #14 merged |
| `security/sca-license-fuzz` | `3497eeb3ea3cb218a99fd9c79fa527ac41993ad6` | 2026-12-11 | 0 | #15 merged |
| `test/af-iso-shared-sha` | `dda650075e5025c6ae10c6242c6c3c8895f057c4` | 2026-12-28 | 0 | #66 closed |
| `test/vm-teardown-and-pids-proof` | `bf84a35fad60f7fd36cbaceffff75eea8c40aa88` | 2026-12-13 | 0 | #21 merged |

## wasla-evidence (12 branches)

| Branch | Head | Last commit | Ahead of main | PR |
|---|---|---|---|---|
| `r11/adversarial-results` | `2d18fc3d9e965038516d08dacfcba02492656a5b` | 2026-12-30 | 0 | #8 merged |
| `r11/executor-forensic-and-inventory` | `5401a7024a2c8394dda96a30c6826252360d62c3` | 2026-12-30 | 0 | #7 merged |
| `r11/executor-round11-3` | `cd22d2a57c1ce0d5e1d78d107748e1fe55ee34e3` | 2026-12-31 | 0 | #9 merged |
| `r12/f001-deletion` | `b78b8757001206a5dc7e1cfc0b6b8ba501870610` | 2026-12-31 | 0 | #10 merged |
| `r13/executor` | `8bad11c81ea3cbe0ea228de594b876ecd5551b61` | 2027-01-01 | 0 | #11 merged |
| `r13/executor-8` | `90879852b1dda6b90c8cc0fc779900a22e96f276` | 2027-01-01 | 0 | #12 merged |
| `reports/round-04-executor-triage` | `f027b5980e166941602faf945fe444c2c1b86041` | 2027-01-01 | 0 | #1 merged |
| `reports/round-05-executor` | `6a2e7922afa16db56ebd01423c0e71fddb473454` | 2026-12-30 | 0 | #2 merged |
| `reports/round-06-executor` | `4563b7832e84604c2b0e68d39af8e99c52853e0c` | 2026-12-30 | 0 | #3 merged |
| `reports/round-07-executor` | `c9328513f06cd4a4357bae90cfc6f90954bdf75b` | 2026-12-30 | 0 | #4 merged |
| `reports/round-08-executor` | `af03327012e16361a796c6f1ba49785f252b23bd` | 2026-12-30 | 0 | #5 merged |
| `reports/round-09-executor` | `4cb28644669b0b198cb1b5fc10c1da100e07088c` | 2026-12-30 | 0 | #6 merged |
