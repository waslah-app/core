# Core remote branch inventory — 2026-12-26 (read-only)

Status: **REPORTED**. Nothing was deleted, tagged or pushed to any branch. No deletion happens without the
owner's explicit approval of a final list, and every branch gets an `archive/<branch>` tag on its exact SHA
(verified with `git ls-remote --tags`) before it is removed. Categories C, D and E need each unique commit
reviewed first.

Base: `origin/main` = `da9e2c5e4a3796b7452ceab6129013d44ae1b54a`. Supersedes nothing: `BRANCH_LOG-2026-12.md` (2026-12-12) recommended deleting
43 branches; none was deleted, and they appear again below.

## Method (repeatable)

```
git fetch --prune origin
# for every remote branch B other than main:
git merge-base --is-ancestor B origin/main        # reachable
git rev-list --count origin/main..B               # ahead
git cherry origin/main B | grep -c '^+'           # unique patches
git rev-list --count B..origin/main               # behind
gh pr list --state all --json number,state,headRefName,headRefOid,mergeCommit
```

Category rules, in order: **B** an open PR; **A** reachable from main or 0 unique patches; **C** a merged PR
with unique patches (squash-merge); **D** a PR closed unmerged; **E** no PR.

## Summary — 121 branches other than main

| Category | Count |
|---|---|
| A — merged, no unique patch | 102 |
| B — open PR | 0 |
| C — merged PR, unique (pre-squash) patches | 10 |
| D — PR closed unmerged | 7 |
| E — no PR | 2 |

All 10 C branches have a head equal to their merged PR's head (`headRefOid`), so the unique SHAs are the
pre-squash commits of a merged PR. That is evidence, not proof, that no content is missing: the per-commit
review is still open. `gov/codeowners-xuuux-voox` touches CODEOWNERS history and is out of scope for any
action here.

## Full table

| Cat | Branch | Head SHA | Ahead | Unique | Behind | Last commit | PR | Evidence |
|---|---|---|---|---|---|---|---|---|
| A | `chore/consumer-pin-market-4a2c7f1c` | `da024725bf5d814b94123b2e5566688b7f134a12` | 0 | 0 | 6 | 2026-12-25 | #191:MERGED | fully reachable from main |
| A | `chore/consumer-pin-move-pro-20261226` | `f6d799b4a16674908d3dcfd1329ff176977fd629` | 0 | 0 | 1 | 2026-12-25 | #200:MERGED | fully reachable from main |
| A | `chore/consumer-pins-market-move-pro-20261224` | `d764ccad968bff5a7571ef9341403d3adecbcff3` | 0 | 0 | 30 | 2026-12-23 | #190:MERGED | fully reachable from main |
| A | `chore/consumer-pins-market-tools-20261223` | `3e51c06a61b609a5e4651b9cfdf3ee63f80ddbee` | 0 | 0 | 34 | 2026-12-23 | #188:MERGED | fully reachable from main |
| A | `chore/consumer-pins-move-pro-market-20261223b` | `b27cf3d7ead447065f02eb88877955231e818708` | 0 | 0 | 32 | 2026-12-23 | #189:MERGED | fully reachable from main |
| A | `chore/consumer-pins-trust-tools-20261225` | `e88bbdf70179050ce6fabebd527e5435527d1ab6` | 0 | 0 | 3 | 2026-12-25 | #199:MERGED | fully reachable from main |
| A | `chore/drop-move-pro-vendored-waiver-20261223` | `7a5da6b6163862dbf6d232ebdc224d4e19e8b5c5` | 0 | 0 | 36 | 2026-12-23 | #187:MERGED | fully reachable from main |
| A | `chore/m46-fix-test-count` | `714ce3d8abf13df5fe3a50e4a6ec93f8f500dfb4` | 0 | 0 | 496 | 2026-09-15 | #50:MERGED | fully reachable from main |
| A | `chore/pins-move-pro-trust-2026-12-24` | `bcadadd34d10cff775b40e80a4805393bb79aed2` | 0 | 0 | 10 | 2026-12-24 | #197:MERGED | fully reachable from main |
| A | `ci/apt-third-party-sources` | `7e8d340a35c4abab433739cb4e04594ba3e5c3d3` | 0 | 0 | 338 | 2026-12-14 | #137:MERGED | fully reachable from main |
| A | `ci/consumer-compat-market` | `37c1c92bf742375ae3ef5abe41d54ff9e60037c7` | 0 | 0 | 406 | 2026-12-10 | #95:MERGED | fully reachable from main |
| A | `ci/core-pins-round8` | `5c64aad36b8eb80356edd665d16df6f87c386ca0` | 0 | 0 | 204 | 2026-12-18 | #175:MERGED | fully reachable from main |
| A | `ci/host-bundle-port-holder-diagnostics` | `2adc0aa00c5445256fe92604503c8dbe1b54e9b2` | 0 | 0 | 21 | 2026-12-24 | #192:MERGED | fully reachable from main |
| A | `ci/integrity-1.2.2-step1` | `caca10d44312d4ce370612518cfff03adad72815` | 0 | 0 | 389 | 2026-12-10 | #101:MERGED | fully reachable from main |
| A | `ci/integrity-1.2.2-step2` | `f26bd5aafbe805bfbb4e463948580c4c60556055` | 0 | 0 | 387 | 2026-12-10 | #102:MERGED | fully reachable from main |
| A | `ci/merge-queue-step1` | `6cfae29c968bb5864861e819c08d18efd6d388b0` | 0 | 0 | 149 | 2026-12-19 | #155:MERGED | fully reachable from main |
| A | `ci/merge-queue-step2` | `cb8ce2ace500d1a2e12ac331df7ebb209eafc2fc` | 0 | 0 | 101 | 2026-12-19 | #156:MERGED | fully reachable from main |
| A | `ci/mirror-gcr-docker-hub-outage` | `62e7c9fd1b480b9c0968c13fd5a79069fa6d3980` | 0 | 0 | 193 | 2026-12-18 | #165:MERGED | fully reachable from main |
| A | `ci/pin-gate-workflows-actions-v7` | `c2cc620a3d7a242f926547111939bd5f54fd25bf` | 0 | 0 | 403 | 2026-12-10 | #96:MERGED | fully reachable from main |
| A | `ci/pin-integrity-1.2.1-step1` | `66654156e4b7c5a0a4c92d385ae41f2f082cc9c8` | 1 | 0 | 398 | 2026-12-10 | #99:MERGED | every commit has a patch-equivalent on main (`git cherry`) |
| A | `ci/upgrade-gate-workflows-actions-v7` | `c931ef4c338e864478d2b61de909768e1fac0930` | 0 | 0 | 401 | 2026-12-10 | #97:MERGED | fully reachable from main |
| A | `contracts/dec05-move-plans-planned` | `64ff2eaf2c3fa8423ab3f8d0b31e4e8a72fb7639` | 0 | 0 | 303 | 2026-12-15 | #145:MERGED | fully reachable from main |
| A | `contracts/move-pro-account-links-client` | `ed242587910a98cdb171235f5c67d54764ccd437` | 0 | 0 | 361 | 2026-12-12 | #110:MERGED | fully reachable from main |
| A | `contracts/registry-compat-gate` | `1d2854510add0eda0a3b830f9eae3c6f76f5cd80` | 0 | 0 | 377 | 2026-12-11 | #104:MERGED | fully reachable from main |
| A | `contracts/registry-followups-145-26` | `8ddf3e22127fb564ee2011331c73b75f4c6dd46e` | 0 | 0 | 301 | 2026-12-16 | #150:MERGED | fully reachable from main |
| A | `contracts/retire-adr0027-pin-waivers` | `9e802b3b36d7649f744656be2143e0f6f947896a` | 0 | 0 | 363 | 2026-12-12 | #109:MERGED | fully reachable from main |
| A | `core/review-fixes` | `f31cf784ab658e380e46b367c95ef0dc46e0b833` | 0 | 0 | 370 | 2026-12-11 | #106:MERGED | fully reachable from main |
| A | `dependabot/npm_and_yarn/types/node-26.6.11` | `f19661519ccd068aba4986899fd8c2e776b76697` | 0 | 0 | 391 | 2026-12-10 | #76:MERGED | fully reachable from main |
| A | `dependabot/npm_and_yarn/vitest-5.1.2` | `98cd397a76740971cf83e8f6d3e62125ce491953` | 0 | 0 | 383 | 2026-12-10 | #77:MERGED | fully reachable from main |
| A | `deps/pg-8.23.1-typescript-7` | `da5b22b9d687483fa89179bec82aebfc69c385ee` | 0 | 0 | 399 | 2026-12-10 | #98:MERGED | fully reachable from main |
| A | `docs/adr-0022-integration-through-core` | `e0064e8aeb73c4dc90541c5085eb4c936beeadf7` | 0 | 0 | 479 | 2026-12-03 | #55:MERGED | fully reachable from main |
| A | `docs/adr-0036-rls-db-contexts` | `3e163bc675750518cacb30d01df40346d149555f` | 0 | 0 | 196 | 2026-12-18 | #174:MERGED | fully reachable from main |
| A | `docs/backup-193-merged-status` | `465bf6c30acf7db32ae5a86f0dbc093fe8435058` | 0 | 0 | 26 | 2026-12-24 | #195:MERGED | fully reachable from main |
| A | `docs/core-state-reverify-20261208` | `6765ca5597b4a70109b22ad652f7d8fe14e5f530` | 0 | 0 | 419 | 2026-12-08 | #90:MERGED | fully reachable from main |
| A | `docs/ecosystem-ownership-org-paths` | `00a2355349921c679dfb2b82f4fd20d8d6036f0b` | 0 | 0 | 121 | 2026-12-19 | #138:MERGED | fully reachable from main |
| A | `docs/execution-state-superseded` | `1a9354030870675a79f1b11c24cefcc85f0cd46a` | 1 | 0 | 46 | 2026-12-21 | #183:MERGED | every commit has a patch-equivalent on main (`git cherry`) |
| A | `docs/handover-audit-20261224` | `6e882ebea7adab5ed3745a660bdbcf30cc770272` | 0 | 0 | 14 | 2026-12-24 | #196:MERGED | fully reachable from main |
| A | `docs/hosting-readiness` | `3d02bcae1159d08e0c69ff2ad5fab6af551a1a02` | 0 | 0 | 477 | 2026-12-03 | #56:MERGED | fully reachable from main |
| A | `docs/hosting-target-owned-server-no-render` | `57ff3c366ab77d4287c7843aa9e7a1199e5dda8a` | 0 | 0 | 79 | 2026-12-19 | #158:MERGED | fully reachable from main |
| A | `docs/integration-matrix-11-rows` | `b18fa4b4f150acd4e4ac8c225987d63deab820f5` | 1 | 0 | 351 | 2026-12-12 | #121:MERGED | every commit has a patch-equivalent on main (`git cherry`) |
| A | `docs/legacy-names-waslah-app` | `fb2adeecf9951effc5e8b70b7b0479233d88a6b1` | 0 | 0 | 110 | 2026-12-19 | #162:MERGED | fully reachable from main |
| A | `docs/move-repository-reference` | `b3cd763360c2830a089d980bbbd9b2871adc88db` | 0 | 0 | 419 | 2026-12-08 | #91:MERGED | fully reachable from main |
| A | `docs/ownership-matrix-finance-books` | `479dd776066fbc643a0574cbdf605f6caa356304` | 0 | 0 | 359 | 2026-12-12 | #111:MERGED | fully reachable from main |
| A | `docs/portability-capability-matrix` | `8f79e9fe5412bc73615bc316db6576a56924c6aa` | 0 | 0 | 19 | 2026-12-24 | #198:MERGED | fully reachable from main |
| A | `docs/roadmap-tool-registry` | `2959b6faee587f40e2c3cb3a7e435ce585506b7e` | 0 | 0 | 412 | 2026-12-09 | #93:MERGED | fully reachable from main |
| A | `docs/stage-0-architecture` | `adde723ef23423a8c1fda70a747c3cf05e33315c` | 0 | 0 | 454 | 2026-12-05 | #62:MERGED | fully reachable from main |
| A | `feat/account-link-basis-erasure` | `99b15131c77115add89b5b416f483827fd688cb6` | 0 | 0 | 262 | 2026-12-16 | #153:MERGED | fully reachable from main |
| A | `feat/finance-books-ledger` | `60e7bb395f49450711ad232f8fa8e75fe8133bd2` | 1 | 0 | 345 | 2026-12-13 | #126:MERGED | every commit has a patch-equivalent on main (`git cherry`) |
| A | `feat/finance-charge-engine` | `dc4e518bfd83278396e7b31577836b6f6c1d3602` | 1 | 0 | 340 | 2026-12-13 | #132:MERGED | every commit has a patch-equivalent on main (`git cherry`) |
| A | `feat/finance-composition-root` | `308647d6f5ba1cc1235603a0500211306fb11e9f` | 0 | 0 | 314 | 2026-12-14 | #135:MERGED | fully reachable from main |
| A | `feat/finance-documents-payments` | `3c873f1a2cb48ec08e112598cdbfdcde47dd6ef9` | 0 | 0 | 318 | 2026-12-14 | #134:MERGED | fully reachable from main |
| A | `feat/geography-bilingual-provenance` | `20921bbac1b24acd6fbddc5741a9749574ccf824` | 1 | 0 | 350 | 2026-12-13 | #122:MERGED | every commit has a patch-equivalent on main (`git cherry`) |
| A | `feat/geography-governorate-tier` | `e4996d3075f4ec56cf38788d32a5f0bf1056ae1e` | 0 | 0 | 281 | 2026-12-16 | #131:MERGED | fully reachable from main |
| A | `feat/i1-identity-link` | `6577b78119baec99471130a209dffac8238d015f` | 3 | 0 | 467 | 2026-12-04 | #59:MERGED | every commit has a patch-equivalent on main (`git cherry`) |
| A | `feat/identity-public-handle` | `7a409546a06201e7940b67ad1bb3b1e102f163ce` | 0 | 0 | 481 | 2026-11-29 | #54:MERGED | fully reachable from main |
| A | `feat/m46-oldest-age-gauges` | `2cd63bd8763386224cc99442d1fbb1cfd92f21fe` | 0 | 0 | 496 | 2026-09-15 | #48:MERGED | fully reachable from main |
| A | `feat/tool-registry-contract` | `d24f647f431cabf8bfcda51e28fe4ef443f17b63` | 0 | 0 | 414 | 2026-12-09 | #92:MERGED | fully reachable from main |
| A | `feat/tools-permissions` | `4d52286c67096fea6486a248be34319f0f4b5f02` | 0 | 0 | 326 | 2026-12-14 | #130:MERGED | fully reachable from main |
| A | `feat/trust-event-ingress` | `af1f7100425e133e509578284562d9ad05a7524a` | 1 | 0 | 343 | 2026-12-13 | #128:MERGED | every commit has a patch-equivalent on main (`git cherry`) |
| A | `feat/trust-module` | `8621ae3a00f279f70c68fecece2048ef3f9837da` | 0 | 0 | 471 | 2026-12-04 | #60:MERGED | fully reachable from main |
| A | `finance-policy-layer-adr-0029` | `c24d3fda537e46c19a4e5b897b023cf719e70c43` | 1 | 0 | 354 | 2026-12-12 | #117:MERGED | every commit has a patch-equivalent on main (`git cherry`) |
| A | `fix/d01-per-product-channel-scope` | `f1ba4a65521a01a7f9060cc4b7d15a33cfb311db` | 0 | 0 | 48 | 2026-12-20 | #181:MERGED | fully reachable from main |
| A | `fix/deploy-image-digest-pins` | `530535165f1d23d30d33ac4f00264a9869696675` | 0 | 0 | 188 | 2026-12-18 | #167:MERGED | fully reachable from main |
| A | `fix/discount-exceeds-base` | `74204aa7b305f2cbef6415585e955e60e8a85cf4` | 1 | 0 | 346 | 2026-12-13 | #125:MERGED | every commit has a patch-equivalent on main (`git cherry`) |
| A | `fix/dr-drill-tamper-flake` | `40397a310a5b89c80fc1254f5b2cad54cf759340` | 1 | 0 | 344 | 2026-12-13 | #127:MERGED | every commit has a patch-equivalent on main (`git cherry`) |
| A | `fix/f-rl-1-network-ceiling` | `3d5c62d8be7c3833d72a837a65a6345393b16e72` | 0 | 0 | 174 | 2026-12-18 | #148:MERGED | fully reachable from main |
| A | `fix/f17-runtime-role-separation` | `97b0e2d8bfaf4ccf23460775cecaf9b8bb724cca` | 0 | 0 | 232 | 2026-12-17 | #149:MERGED | fully reachable from main |
| A | `fix/f17c-truncate-guard` | `6b4a646e1bc0de1a2f6d3b6a1bb1681e48f92f52` | 0 | 0 | 164 | 2026-12-18 | #147:MERGED | fully reachable from main |
| A | `fix/fk-parity-country-probe` | `91bd919aa82b048d45dc596f348e656a8f3b9729` | 1 | 0 | 349 | 2026-12-13 | #124:MERGED | every commit has a patch-equivalent on main (`git cherry`) |
| A | `fix/identity-first-contact-race` | `e1403b96a8d1df73011cedfec91e2dc47b2e480f` | 0 | 0 | 296 | 2026-12-16 | #151:MERGED | fully reachable from main |
| A | `fix/membership-role-ceiling` | `d1de0dd55397767bff6203b2fe12a4ea8c19a69c` | 0 | 0 | 245 | 2026-12-16 | #154:MERGED | fully reachable from main |
| A | `fix/npm-scripts-compiled` | `7e49c303139e3924a83fa241159818415b3a721c` | 1 | 0 | 347 | 2026-12-13 | #123:MERGED | every commit has a patch-equivalent on main (`git cherry`) |
| A | `fix/platform-operator-surfaces` | `37fe9f9b2a6dbd90b05b8753823e4412d6bccdf0` | 0 | 0 | 278 | 2026-12-16 | #159:MERGED | fully reachable from main |
| A | `fix/policy-engine-safe-range` | `99668365270afcb04f964914f048bab8d71ed563` | 1 | 0 | 353 | 2026-12-12 | #120:MERGED | every commit has a patch-equivalent on main (`git cherry`) |
| A | `fix/registry-drop-move-pro-waiver` | `973e324da473908295e45678cbe3044059e0c284` | 0 | 0 | 257 | 2026-12-16 | #161:MERGED,#142:MERGED | fully reachable from main |
| A | `fix/registry-ignore-tools-plans-test` | `df640b41add8c463a4a369661de573da9571c285` | 0 | 0 | 259 | 2026-12-16 | #160:MERGED | fully reachable from main |
| A | `fix/registry-market-s18b-identities-test` | `198f050d6094aa4b2c9748eb83e53b705110fea6` | 0 | 0 | 240 | 2026-12-16 | #166:MERGED | fully reachable from main |
| A | `fix/registry-move-pro-63-refs` | `51b5899e64b8431dda787f9432b5b7828192344b` | 0 | 0 | 242 | 2026-12-16 | #164:MERGED | fully reachable from main |
| A | `fix/registry-move-pro-geography-regions` | `32fc4a3fb1f8158076cfd35828f21b656bc0edf0` | 0 | 0 | 306 | 2026-12-15 | #143:MERGED | fully reachable from main |
| A | `fix/registry-tools-34-fail-closed-test` | `d7030e65c670084798c62fb819c6c6c2f70d75cb` | 0 | 0 | 227 | 2026-12-17 | #170:MERGED | fully reachable from main |
| A | `fix/registry-trust-relay-resilience` | `9ee549667ebfe117c24e046114d4e9ca71e5db50` | 0 | 0 | 324 | 2026-12-14 | #140:MERGED | fully reachable from main |
| A | `fix/registry-x2-consumer-refs` | `fa69c58799a1b6656f80758ffd29548fec301cd2` | 0 | 0 | 336 | 2026-12-14 | #139:MERGED | fully reachable from main |
| A | `fix/remove-legacy-identity` | `2ce2bd4142603f54b28ad1838e4a1fbfaeafacb2` | 0 | 0 | 57 | 2026-12-19 | #179:MERGED | fully reachable from main |
| A | `fix/session-issue-role-ceiling` | `d5f85dba66339e1f676b9e121daa8f20eddb5a23` | 0 | 0 | 253 | 2026-12-16 | #163:MERGED | fully reachable from main |
| A | `fix/stack-tools-evidence-store-off` | `b9ccc0c2bf958e7e74245649fda4565ccf0050c0` | 0 | 0 | 230 | 2026-12-17 | #169:MERGED | fully reachable from main |
| A | `fix/trust-legacy-write-freeze-185` | `eb0883b06602b2faa2f30a01ac7293c1fca96dd2` | 0 | 0 | 39 | 2026-12-22 | #186:MERGED | fully reachable from main |
| A | `gate/doc-gate-integrity` | `7f03033d63af27ef635eaca8b779152e62e3d55b` | 0 | 0 | 446 | 2026-12-06 | #67:MERGED | fully reachable from main |
| A | `gate/verifier-anchor-step1` | `35bd88139eed8f6ce18579876fdcb09ca481be50` | 0 | 0 | 427 | 2026-12-08 | #87:MERGED | fully reachable from main |
| A | `gate/verifier-anchor-step1b` | `27a3e5bb773b87e01a9a9ea56a8dba8b04113528` | 0 | 0 | 423 | 2026-12-08 | #88:MERGED | fully reachable from main |
| A | `gate/verifier-anchor-step2` | `fc1a3b655cfdfe76940acaab7881b02a4652ed77` | 0 | 0 | 421 | 2026-12-08 | #89:MERGED | fully reachable from main |
| A | `gates/consumer-pins-2026-12-22` | `16d716edf6eb61747bdf7ea5d1731e965fb722c8` | 0 | 0 | 43 | 2026-12-22 | #184:MERGED | fully reachable from main |
| A | `governance/alerts-register` | `608288a01270191c464327f3ea8ac6d0cfa86cd5` | 0 | 0 | 437 | 2026-12-07 | #82:MERGED | fully reachable from main |
| A | `hosting/close-h1-h4` | `ee102232bec616150b589c1b190757da7989e977` | 0 | 0 | 475 | 2026-12-04 | #57:MERGED | fully reachable from main |
| A | `hosting/pool-error-survival` | `c6a6e7e86c9294ed49d96e6895748097fd10eb21` | 0 | 0 | 468 | 2026-12-04 | #58:MERGED | fully reachable from main |
| A | `identity/account-links` | `b8fc6df91d89bfa3894fa48764b402d3a16b3e3a` | 0 | 0 | 365 | 2026-12-12 | #108:MERGED | fully reachable from main |
| A | `money/provider-payments` | `7d5e453c0c7845c748ce38568e3a59e8376fe81f` | 0 | 0 | 373 | 2026-12-11 | #105:MERGED | fully reachable from main |
| A | `registry/market-consumer-truth` | `8255bcbcfc009193236ea617bc3d9c7fc81d921b` | 0 | 0 | 367 | 2026-12-11 | #107:MERGED | fully reachable from main |
| A | `registry/trust-relay-ops` | `5077c4558c374f14e64f8d0176510de4af23261e` | 1 | 0 | 341 | 2026-12-13 | #133:MERGED | every commit has a patch-equivalent on main (`git cherry`) |
| A | `runtime/relay-workers` | `a3e68390b13ff2c2ad667b20d5ab79c1e43c0157` | 0 | 0 | 462 | 2026-12-04 | #61:MERGED | fully reachable from main |
| A | `sec/rls-batch1-idempotency-key` | `a95436bff5a083f691acd2e3c6865ee256be30cb` | 0 | 0 | 214 | 2026-12-18 | #171:MERGED | fully reachable from main |
| A | `test/erasure-redaction-assertion` | `cfb42bc656abac761daefba27026862f2ab6a89d` | 1 | 0 | 120 | 2026-12-19 | #176:MERGED | every commit has a patch-equivalent on main (`git cherry`) |
| A | `test/identity-register-race-carryover` | `95eba066da43c387be3862288d832879509e8e87` | 0 | 0 | 157 | 2026-12-18 | #157:MERGED | fully reachable from main |
| C | `ci/integrity-1.2.1-step2` | `91cbf7bee1a9a21a1664d69ed7902f07f60e1e6d` | 2 | 1 | 396 | 2026-12-10 | #100:MERGED | branch head == PR #100 head; squash-merged as `aa3941c6` — unique SHAs are pre-squash commits (content check pending per commit) |
| C | `ci/pin-actions-to-sha` | `c2c14b1304c47728029d0f99b77fdd6e798f12da` | 5 | 4 | 432 | 2026-12-07 | #85:MERGED | branch head == PR #85 head; squash-merged as `13348cda` — unique SHAs are pre-squash commits (content check pending per commit) |
| C | `ci/pin-actions-to-sha-gates` | `03dbb0d14ac092bd7aa313cf626ba3be89b83f99` | 4 | 2 | 431 | 2026-12-07 | #86:MERGED | branch head == PR #86 head; squash-merged as `9c9efc2d` — unique SHAs are pre-squash commits (content check pending per commit) |
| C | `dependabot/docker/node-26-bookworm-slim` | `5e6168e617fc9ea9c3c7595802e79a4a86d5e979` | 4 | 2 | 397 | 2026-12-10 | #72:MERGED | branch head == PR #72 head; squash-merged as `9642fb36` — unique SHAs are pre-squash commits (content check pending per commit) |
| C | `dependabot/npm_and_yarn/npm-minor-patch-a57df71bf8` | `47fc4370a8aeed91ac8cfd48c753d8ae253ff4a6` | 2 | 2 | 47 | 2026-12-21 | #182:MERGED | branch head == PR #182 head; squash-merged as `4bfc534c` — unique SHAs are pre-squash commits (content check pending per commit) |
| C | `docs/backup-phase-1-inventory` | `5d80c170fab20556f8780cfdc7c428ac374bfa77` | 3 | 3 | 29 | 2026-12-24 | #194:MERGED | branch head == PR #194 head; squash-merged as `7a79759b` — unique SHAs are pre-squash commits (content check pending per commit) |
| C | `feat/backup-kit-v2` | `0a49c7b8160ffe72475ab770d2b27e25ce7e3ca5` | 7 | 6 | 28 | 2026-12-24 | #193:MERGED | branch head == PR #193 head; squash-merged as `63a6c98a` — unique SHAs are pre-squash commits (content check pending per commit) |
| C | `fix/account-link-race` | `1d40cfccdfb4f0e82c1f3b653a58ca33e54d6a60` | 3 | 3 | 349 | 2026-12-13 | #118:MERGED | branch head == PR #118 head; squash-merged as `d145e674` — unique SHAs are pre-squash commits (content check pending per commit) |
| C | `fix/trust-registry-relay` | `7c5c78f319ff7475a9fd6b52f1c8691de46ffcc8` | 2 | 2 | 342 | 2026-12-13 | #129:MERGED | branch head == PR #129 head; squash-merged as `8bef34ac` — unique SHAs are pre-squash commits (content check pending per commit) |
| C | `ops/backup-dr-integration-stack` | `0164073f892ac5a84be6230268db2b188ef53480` | 4 | 4 | 352 | 2026-12-12 | #119:MERGED | branch head == PR #119 head; squash-merged as `e86dcbf9` — unique SHAs are pre-squash commits (content check pending per commit) |
| D | `dependabot/github_actions/actions/setup-node-7` | `3d0be4dcc2e5ae6bf37f6a1ab799b41ea92f53b1` | 1 | 1 | 405 | 2026-12-10 | #73:CLOSED | PR closed unmerged; each unique commit to be reviewed before any decision |
| D | `dependabot/npm_and_yarn/npm-minor-patch-5f1949c804` | `7e97341f5ff1f396bac975b2f3520eed70b89a33` | 1 | 1 | 438 | 2026-12-07 | #75:CLOSED | PR closed unmerged; each unique commit to be reviewed before any decision |
| D | `dependabot/npm_and_yarn/typescript-7.0.2` | `00d5d2f175f0f04e584fbccf1527d1d75834b89c` | 1 | 1 | 439 | 2026-12-06 | #78:CLOSED | PR closed unmerged; each unique commit to be reviewed before any decision |
| D | `fix/core-runtime-least-privilege` | `359dd9fac964ff0ca7251781ebeb0fe5309ff871` | 2 | 2 | 241 | 2026-12-17 | #168:CLOSED | PR closed unmerged; each unique commit to be reviewed before any decision |
| D | `fix/identity-legacy-conflict` | `c1848a3800d44b74601b01a4e8acd349c44df3da` | 11 | 6 | 163 | 2026-12-18 | #152:CLOSED | PR closed unmerged; each unique commit to be reviewed before any decision |
| D | `fix/identity-register-race` | `f0d6acb80e480bbdcb20a6b9fe8a76b0faad3420` | 4 | 2 | 310 | 2026-12-15 | #141:CLOSED | PR closed unmerged; each unique commit to be reviewed before any decision |
| D | `gov/codeowners-xuuux-voox` | `9f823191fdd0652cc39219bf34db91db88398676` | 8 | 1 | 195 | 2026-12-18 | #146:CLOSED | PR closed unmerged; each unique commit to be reviewed before any decision |
| E | `ci/f07-core-slug-step2` | `b355bd785caf92d1858b11133d6f3a12b11ecee9` | 1 | 1 | 309 | 2026-12-15 | - | no PR; each unique commit to be reviewed before any decision |
| E | `ops/multi-site-backup-dr-integration` | `5df0af391b60fc1a01b896dc99cdd9353ccf26f0` | 1 | 1 | 353 | 2026-12-12 | - | no PR; each unique commit to be reviewed before any decision |

## Not claimed

- No branch was deleted or tagged. No ruleset, CODEOWNERS file or required check was changed.
- Categories C, D, E: content equivalence per commit is **NOT VERIFIED**.
- The counts are for the base SHA above; any later push changes them, so they are re-checked at execution time.
