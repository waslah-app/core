# Branch verdicts — WASLA organisation, 2027-01-02 (Task 5b)

For every remote branch with commits ahead of `main` after Task 5a. Columns: commits ahead (`git rev-list --count`), unique patches (`git cherry` `+`), date of the oldest commit not on `main`, the PR, and the verdict with its evidence. Sorted oldest first. **No branch in this table has been deleted.** Deleting a branch from the "delete" rows waits for this PR to be reviewed.

Rules applied: an open PR means the branch follows its PR. A merged PR whose head is the branch head, or an ancestor of it, means a squash-merge with nothing lost, so the branch is deleted. A closed PR with a written reason for superseding is deleted. A branch with no PR is judged on its content. Anything that was deliberately kept, or that needs an operational decision, gets «يحتاج قرار مالك».

## core (40)

| Branch | Head | Ahead | Unique | Oldest | PR | Verdict | Evidence |
|---|---|---|---|---|---|---|---|
| `feat/i1-identity-link` | `6577b78119baec99471130a209dffac8238d015f` | 3 | 0 | 2026-12-04 | #59 merged | يُهجر ويُحذف | رأس الفرع = رأس #59 المدموج (squash)؛ لا محتوى مفقود. |
| `dependabot/docker/node-26-bookworm-slim` | `5e6168e617fc9ea9c3c7595802e79a4a86d5e979` | 4 | 2 | 2026-12-06 | #72 merged | يُهجر ويُحذف | رأس الفرع = رأس #72 المدموج (squash)؛ لا محتوى مفقود. |
| `dependabot/npm_and_yarn/typescript-7.0.2` | `00d5d2f175f0f04e584fbccf1527d1d75834b89c` | 1 | 1 | 2026-12-06 | #78 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `ci/pin-actions-to-sha` | `c2c14b1304c47728029d0f99b77fdd6e798f12da` | 5 | 4 | 2026-12-07 | #85 merged | يُهجر ويُحذف | رأس الفرع = رأس #85 المدموج (squash)؛ لا محتوى مفقود. |
| `ci/pin-actions-to-sha-gates` | `03dbb0d14ac092bd7aa313cf626ba3be89b83f99` | 4 | 2 | 2026-12-07 | #86 merged | يُهجر ويُحذف | رأس الفرع = رأس #86 المدموج (squash)؛ لا محتوى مفقود. |
| `dependabot/npm_and_yarn/npm-minor-patch-5f1949c804` | `7e97341f5ff1f396bac975b2f3520eed70b89a33` | 1 | 1 | 2026-12-07 | #75 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `ci/integrity-1.2.1-step2` | `91cbf7bee1a9a21a1664d69ed7902f07f60e1e6d` | 2 | 1 | 2026-12-10 | #100 merged | يُهجر ويُحذف | رأس الفرع = رأس #100 المدموج (squash)؛ لا محتوى مفقود. |
| `ci/pin-integrity-1.2.1-step1` | `66654156e4b7c5a0a4c92d385ae41f2f082cc9c8` | 1 | 0 | 2026-12-10 | #99 merged | يُهجر ويُحذف | رأس الفرع = رأس #99 المدموج (squash)؛ لا محتوى مفقود. |
| `dependabot/github_actions/actions/setup-node-7` | `3d0be4dcc2e5ae6bf37f6a1ab799b41ea92f53b1` | 1 | 1 | 2026-12-10 | #73 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `docs/integration-matrix-11-rows` | `b18fa4b4f150acd4e4ac8c225987d63deab820f5` | 1 | 0 | 2026-12-12 | #121 merged | يُهجر ويُحذف | رأس الفرع = رأس #121 المدموج (squash)؛ لا محتوى مفقود. |
| `finance-policy-layer-adr-0029` | `c24d3fda537e46c19a4e5b897b023cf719e70c43` | 1 | 0 | 2026-12-12 | #117 merged | يُهجر ويُحذف | رأس الفرع = رأس #117 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/policy-engine-safe-range` | `99668365270afcb04f964914f048bab8d71ed563` | 1 | 0 | 2026-12-12 | #120 merged | يُهجر ويُحذف | رأس الفرع = رأس #120 المدموج (squash)؛ لا محتوى مفقود. |
| `ops/backup-dr-integration-stack` | `0164073f892ac5a84be6230268db2b188ef53480` | 4 | 4 | 2026-12-12 | #119 merged | يُهجر ويُحذف | رأس الفرع = رأس #119 المدموج (squash)؛ لا محتوى مفقود. |
| `ops/multi-site-backup-dr-integration` | `5df0af391b60fc1a01b896dc99cdd9353ccf26f0` | 1 | 1 | 2026-12-12 | — | يحتاج قرار مالك | بلا طلب، commit واحد «wip» لخط نسخ احتياطي متعدد المواقع. عمل تشغيلي قد يكون مطلوبًا؛ لا يُحذف بلا قرار. |
| `feat/finance-books-ledger` | `60e7bb395f49450711ad232f8fa8e75fe8133bd2` | 1 | 0 | 2026-12-13 | #126 merged | يُهجر ويُحذف | رأس الفرع = رأس #126 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/finance-charge-engine` | `dc4e518bfd83278396e7b31577836b6f6c1d3602` | 1 | 0 | 2026-12-13 | #132 merged | يُهجر ويُحذف | رأس الفرع = رأس #132 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/geography-bilingual-provenance` | `20921bbac1b24acd6fbddc5741a9749574ccf824` | 1 | 0 | 2026-12-13 | #122 merged | يُهجر ويُحذف | رأس الفرع = رأس #122 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/trust-event-ingress` | `af1f7100425e133e509578284562d9ad05a7524a` | 1 | 0 | 2026-12-13 | #128 merged | يُهجر ويُحذف | رأس الفرع = رأس #128 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/account-link-race` | `1d40cfccdfb4f0e82c1f3b653a58ca33e54d6a60` | 3 | 3 | 2026-12-13 | #118 merged | يُهجر ويُحذف | رأس الفرع = رأس #118 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/discount-exceeds-base` | `74204aa7b305f2cbef6415585e955e60e8a85cf4` | 1 | 0 | 2026-12-13 | #125 merged | يُهجر ويُحذف | رأس الفرع = رأس #125 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/dr-drill-tamper-flake` | `40397a310a5b89c80fc1254f5b2cad54cf759340` | 1 | 0 | 2026-12-13 | #127 merged | يُهجر ويُحذف | رأس الفرع = رأس #127 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/fk-parity-country-probe` | `91bd919aa82b048d45dc596f348e656a8f3b9729` | 1 | 0 | 2026-12-13 | #124 merged | يُهجر ويُحذف | رأس الفرع = رأس #124 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/npm-scripts-compiled` | `7e49c303139e3924a83fa241159818415b3a721c` | 1 | 0 | 2026-12-13 | #123 merged | يُهجر ويُحذف | رأس الفرع = رأس #123 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/trust-registry-relay` | `7c5c78f319ff7475a9fd6b52f1c8691de46ffcc8` | 2 | 2 | 2026-12-13 | #129 merged | يُهجر ويُحذف | رأس الفرع = رأس #129 المدموج (squash)؛ لا محتوى مفقود. |
| `registry/trust-relay-ops` | `5077c4558c374f14e64f8d0176510de4af23261e` | 1 | 0 | 2026-12-13 | #133 merged | يُهجر ويُحذف | رأس الفرع = رأس #133 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/identity-register-race` | `f0d6acb80e480bbdcb20a6b9fe8a76b0faad3420` | 4 | 2 | 2026-12-14 | #141 closed | يُهجر ويُحذف | #141 مستبدَل بـ#151 المدموج. |
| `ci/f07-core-slug-step2` | `b355bd785caf92d1858b11133d6f3a12b11ecee9` | 1 | 1 | 2026-12-15 | — | يحتاج قرار مالك | **صُحِّح (E-26):** تغييرُه غيرُ موجودٍ على main، ولا طلبَ له؛ مشطوبٌ من قائمةِ الحذف. |
| `gov/codeowners-xuuux-voox` | `9f823191fdd0652cc39219bf34db91db88398676` | 8 | 1 | 2026-12-15 | #146 closed | يخالف قرار مالك — يُغلق ويُحذف | #146 أُغلق: قاعدة مالك وحيد تخالف قرار §6.1 (أربعة مالكين). مستبدَل بـ#177. |
| `fix/identity-legacy-conflict` | `c1848a3800d44b74601b01a4e8acd349c44df3da` | 11 | 6 | 2026-12-16 | #152 closed | يخالف قرار مالك — يُغلق ويُحذف | FACT: يضيف `findIdentityByLegacy` ويقرأ `input.legacy_id`/`source_system` في `POST /v1/identities`؛ ADR 0037 يزيل ذلك. #152 أُغلق مستبدَلًا بـ#179. |
| `fix/core-runtime-least-privilege` | `359dd9fac964ff0ca7251781ebeb0fe5309ff871` | 2 | 2 | 2026-12-17 | #168 closed | يُهجر ويُحذف | #168 مستبدَل بـ#149 المدموج؛ الدور `wasla_core_app` على main. |
| `test/erasure-redaction-assertion` | `cfb42bc656abac761daefba27026862f2ab6a89d` | 1 | 0 | 2026-12-19 | #176 merged | يُهجر ويُحذف | رأس الفرع = رأس #176 المدموج (squash)؛ لا محتوى مفقود. |
| `dependabot/npm_and_yarn/npm-minor-patch-a57df71bf8` | `47fc4370a8aeed91ac8cfd48c753d8ae253ff4a6` | 2 | 2 | 2026-12-21 | #182 merged | يُهجر ويُحذف | رأس الفرع = رأس #182 المدموج (squash)؛ لا محتوى مفقود. |
| `docs/execution-state-superseded` | `1a9354030870675a79f1b11c24cefcc85f0cd46a` | 1 | 0 | 2026-12-21 | #183 merged | يُهجر ويُحذف | رأس الفرع = رأس #183 المدموج (squash)؛ لا محتوى مفقود. |
| `docs/backup-phase-1-inventory` | `5d80c170fab20556f8780cfdc7c428ac374bfa77` | 3 | 3 | 2026-12-24 | #194 merged | يُهجر ويُحذف | رأس الفرع = رأس #194 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/backup-kit-v2` | `0a49c7b8160ffe72475ab770d2b27e25ce7e3ca5` | 7 | 6 | 2026-12-24 | #193 merged | يُهجر ويُحذف | رأس الفرع = رأس #193 المدموج (squash)؛ لا محتوى مفقود. |
| `gates/doc-gate-1.0.1-step2` | `09c0bacff17dad3e726bac6e010b53e45cf2275b` | 1 | 1 | 2026-12-27 | — | يُهجر ويُحذف | كسابقه. |
| `dependabot/docker/node-91800df` | `b76a73a6ecff920d5446f89bbbdb2739b90bc870` | 5 | 3 | 2026-12-28 | #212 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `gates/doc-gate-1.0.1-bytes` | `9703bae1f6e9f524fbf5eedca77fdff79e8538ac` | 1 | 1 | 2026-12-28 | — | يُهجر ويُحذف | بلا طلب؛ محرك 1.0.1 تجاوزه 1.1.0 على main و1.1.1 في #222/#223. |
| `gates/doc-gate-1.1.1-step1` | `0530340031d4a725384f27dc947efc85508b61e9` | 1 | 1 | 2027-01-02 | #222 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `gates/doc-gate-1.1.1-step2` | `f85111905f48062cee16f872877e68cea02595c0` | 2 | 2 | 2027-01-02 | #223 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |

## trust (35)

| Branch | Head | Ahead | Unique | Oldest | PR | Verdict | Evidence |
|---|---|---|---|---|---|---|---|
| `ci/bump-checkout-setupnode-v7` | `a422962ff268316aa6c56419a0165fad70ae4891` | 1 | 1 | 2026-12-07 | #29 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `ci/pin-all-actions` | `147e51151055aaab05467e4126f0c8f9919c7213` | 4 | 4 | 2026-12-07 | #34 merged | يُهجر ويُحذف | رأس الفرع = رأس #34 المدموج (squash)؛ لا محتوى مفقود. |
| `dependabot/github_actions/actions/setup-node-7` | `4225d5742098d37c3b51a54d5606231307948f08` | 1 | 1 | 2026-12-07 | #15 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `dependabot/npm_and_yarn/vitest-5.1.2` | `480964ae1f98cc330bb5be152da22ac2e9ac1d6d` | 1 | 1 | 2026-12-07 | #16 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `gates/pin-checkout-setupnode-v7` | `b6624c8b9c1f6b51f08958a78c14d239eeced2f0` | 1 | 1 | 2026-12-07 | #19 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `gates/pin-v7-hashes` | `712c05c43857e3cb897e858c25d2cf2493c3466c` | 1 | 1 | 2026-12-07 | #28 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `gates/pins-all-workflows` | `8ba387752849724ada2634da8afc5d5c97cb6e22` | 2 | 2 | 2026-12-07 | #33 merged | يُهجر ويُحذف | رأس الفرع = رأس #33 المدموج (squash)؛ لا محتوى مفقود. |
| `gates/private-repo-auth` | `c2637f6c4fc459e0f87ddd243df8109e969fc567` | 1 | 1 | 2026-12-07 | #21 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `gate/trust-public-perms-pins1` | `f1596a49f4c643934bffdb912d04231529431e37` | 5 | 5 | 2026-12-08 | #41 merged | يُهجر ويُحذف | #41 مدموج؛ رأس الطلب سلف للفرع، والزائد commit دمج من main. |
| `gate/trust-public-perms2` | `39d36fb0a3c33cc4e56c3da6be2efb7955ec0e8c` | 8 | 7 | 2026-12-08 | #42 merged | يُهجر ويُحذف | #42 مدموج؛ الزائد دمج main فقط. |
| `test/trust-ownership-negative` | `8d44c86f1e43b898cc551faddaab78d5e717f46e` | 2 | 1 | 2026-12-08 | #43 merged | يُهجر ويُحذف | رأس الفرع = رأس #43 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/tr5-data-export` | `10e497763f1f1865d32c4def1752427005fb7700` | 3 | 1 | 2026-12-09 | #44 merged | يُهجر ويُحذف | رأس الفرع = رأس #44 المدموج (squash)؛ لا محتوى مفقود. |
| `ci/core-live-job` | `c09328f814cbb2304bc3524aae07c25e7e758e21` | 2 | 2 | 2026-12-10 | #50 merged | يُهجر ويُحذف | رأس الفرع = رأس #50 المدموج (squash)؛ لا محتوى مفقود. |
| `ci/pin-integrity-1.2.1-step1` | `951b45f16902ac1e97123571341bf1afa077f66c` | 1 | 0 | 2026-12-10 | #51 merged | يُهجر ويُحذف | رأس الفرع = رأس #51 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/tr-9-verification` | `cc7ea9c6eb5fbc8b4e74536de552b6536582e0a3` | 1 | 0 | 2026-12-12 | #73 merged | يُهجر ويُحذف | رأس الفرع = رأس #73 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/trust-tr8-hardening` | `9275948a921bee85a417f134b03baacaf01ab3be` | 1 | 0 | 2026-12-12 | #71 merged | يُهجر ويُحذف | رأس الفرع = رأس #71 المدموج (squash)؛ لا محتوى مفقود. |
| `gates/core-pin-e86dcbf` | `26c6e18f1c83770b441c788d84b3bfb6b640638e` | 1 | 0 | 2026-12-12 | #74 merged | يُهجر ويُحذف | رأس الفرع = رأس #74 المدموج (squash)؛ لا محتوى مفقود. |
| `apps/flutter-trust` | `3d79a3631dc38dab45f9c1a5bbc0d2611b91328c` | 5 | 5 | 2026-12-13 | #72 merged | يُهجر ويُحذف | رأس الفرع = رأس #72 المدموج (squash)؛ لا محتوى مفقود. |
| `chore/repo-hygiene` | `e4ee1916de3040df1d3b0c4ea0827b61408d6fe4` | 1 | 0 | 2026-12-13 | #81 merged | يُهجر ويُحذف | رأس الفرع = رأس #81 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/core-pin-0453cb3` | `449b8069d566714a3a1b6ddf1b8fff1064b36ec7` | 1 | 0 | 2026-12-13 | #80 merged | يُهجر ويُحذف | رأس الفرع = رأس #80 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/outbox-relay` | `3d460e8d08ee8f33746c62bf6c3c94f97ca575e8` | 1 | 0 | 2026-12-13 | #78 merged | يُهجر ويُحذف | رأس الفرع = رأس #78 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/outbox-relay-ops` | `ffd2b81c2bd261f732070c69ed3c3edc65fb80b1` | 1 | 0 | 2026-12-13 | #82 merged | يُهجر ويُحذف | رأس الفرع = رأس #82 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/tr10-contact-otp-core-links` | `a3dd7116681451332123b023313bacf2a7a4f030` | 2 | 2 | 2026-12-13 | #76 merged | يُهجر ويُحذف | رأس الفرع = رأس #76 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/tr8-atomic-attempt-limits` | `20dbf53a01a0158d8a11be0500266d9dba28c963` | 1 | 0 | 2026-12-13 | #75 merged | يُهجر ويُحذف | رأس الفرع = رأس #75 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/tr8-p4-throttle-nfkc` | `f081f3f8035b14290be71810f0cf78e5e9cc02b4` | 1 | 0 | 2026-12-13 | #77 merged | يُهجر ويُحذف | رأس الفرع = رأس #77 المدموج (squash)؛ لا محتوى مفقود. |
| `gov/ci-pin-0453cb3` | `65a9310595020f12f35a822ba6a546cfb73c1fd4` | 1 | 0 | 2026-12-13 | #79 merged | يُهجر ويُحذف | رأس الفرع = رأس #79 المدموج (squash)؛ لا محتوى مفقود. |
| `ci/f07c-slug-step2` | `b3470278d4dd95732a831c046b839e900dc00e3e` | 1 | 1 | 2026-12-15 | — | يُهجر ويُحذف | بلا طلب؛ سير العمل على main يجلب من `waslah-app`. الإثبات في §«إثباتُ الصفّين 61 و78» أدناه (E-61). |
| `ops/trust-local-hosting` | `2e31c28ee191c0020517c5a38ac0981c2a78a1fa` | 11 | 5 | 2026-12-17 | #107 merged | يُهجر ويُحذف | رأس الفرع = رأس #107 المدموج (squash)؛ لا محتوى مفقود. |
| `gates/pin-ci-core-179` | `64a84053718792d0362839daa87a5240fed9c868` | 3 | 0 | 2026-12-19 | #112 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `test/issue-36-device-matrix` | `12bd5b5268ff2d470b8af78cc689bf361b4237a6` | 2 | 2 | 2026-12-21 | #119 merged | يُهجر ويُحذف | رأس الفرع = رأس #119 المدموج (squash)؛ لا محتوى مفقود. |
| `test/af-prearrival-139` | `ee8fa4846adb7de9fe649d836ccc3b42c3365637` | 1 | 1 | 2026-12-28 | — | يُهجر ويُحذف | فرع اختبار لقياس DIR-09 §3 بلا طلب؛ القياس مسجل على trust#139. |
| `gates/doc-gate-integrity-commit-status` | `453348686216d7bfbbcb7eca828c8e9ae0c67266` | 2 | 0 | 2026-12-29 | #143 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `gates/doc-gate-integrity-status-pins` | `c65c10e96ac8713f017afc7951eeb6bb99d2d15c` | 1 | 0 | 2026-12-29 | #142 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `ci/doc-gate-engine-1.1.0-step2` | `dde866104ca44c1e8eae2a60a4cef6cd149ed881` | 5 | 4 | 2027-01-01 | #151 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `ci/doc-gate-engine-1.1.1-step1` | `a0d5f5501d7085a23a592fd9321988fd3042423d` | 1 | 1 | 2027-01-02 | #152 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |

## move-pro (26)

| Branch | Head | Ahead | Unique | Oldest | PR | Verdict | Evidence |
|---|---|---|---|---|---|---|---|
| `dependabot/npm_and_yarn/apps/miniapp/preact-11.2.0` | `d3b0e25bebc2f1ce4be103d96019d1e6be38f1ce` | 2 | 2 | 2026-12-05 | #5 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `dependabot/npm_and_yarn/apps/miniapp/preact-render-to-string-6.8.3` | `58605b334387751b25f4acec1c4e9273c2753117` | 2 | 2 | 2026-12-05 | #6 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `dependabot/npm_and_yarn/preact-11.2.0` | `d2de7b78c045a2b39b10ed85766544e914a43a6c` | 2 | 2 | 2026-12-05 | #7 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `feat/core-live-interop` | `02dee07adc1fb48182868bced0e2c24fc079feb7` | 2 | 2 | 2026-12-05 | #8 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `feat/identity-linked` | `fccffacc079027645d28f760c6287709bf3d5aef` | 3 | 3 | 2026-12-05 | #9 merged | يُهجر ويُحذف | رأس الفرع = رأس #9 المدموج (squash)؛ لا محتوى مفقود. |
| `dependabot/npm_and_yarn/preact-render-to-string-6.8.3` | `296444a49c392884641cc20f2251d17c873ed1de` | 2 | 2 | 2026-12-06 | #3 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `docs/backup-dr-evidence-review-20261206` | `897ac3e28fe5a7dd6e9cec36d8d23b87d814d270` | 1 | 1 | 2026-12-06 | #14 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `docs/d2-identity-link-evidence` | `e601122863a3723a98082f5d310582f7fc499539` | 11 | 8 | 2026-12-06 | #19 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `feat/p1-7-identity-link-roundtrip` | `98516496ab8697de2a30b7bf2f17e02c62d4d195` | 6 | 5 | 2026-12-06 | #16 merged | يُهجر ويُحذف | رأس الفرع = رأس #16 المدموج (squash)؛ لا محتوى مفقود. |
| `gate/dependency-policy` | `66f8a4ddd96007948747fb89fb3bbebcb26336ea` | 1 | 1 | 2026-12-06 | #17 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `ci/gate-pins` | `7b2de166f1a6b041638db69d244080af9bcb91b3` | 1 | 1 | 2026-12-07 | — | يُهجر ويُحذف | بلا طلب منذ 2026-12-07؛ تثبيت سيرَي البوابة موجود على main بآلية لاحقة. الإثبات في §«إثباتُ الصفّين 61 و78» أدناه (E-78). |
| `dependabot/github_actions/actions/download-artifact-8.0.2` | `8c3e0e91a31425fd8eb6eb0d2b80ca65cfd38536` | 1 | 1 | 2026-12-07 | #31 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `design/move-marketplace` | `faf5c49118945ee896aaa59dd703a2ad1f24c208` | 3 | 3 | 2026-12-07 | #23 merged | يُهجر ويُحذف | رأس الفرع = رأس #23 المدموج (squash)؛ لا محتوى مفقود. |
| `docs/p13-plan-consistency` | `a8e0078c9dd9d176347c4c1e733cae0618d6ede2` | 2 | 2 | 2026-12-08 | #37 merged | يُهجر ويُحذف | رأس الفرع = رأس #37 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/wr-83-claim-requires-verified-driver` | `37cf11878dc9d4555b9e771db499db71840f30b0` | 1 | 0 | 2026-12-08 | #38 merged | يُهجر ويُحذف | رأس الفرع = رأس #38 المدموج (squash)؛ لا محتوى مفقود. |
| `docs/payment-providers-guide` | `dc03f523fc7ebaa414321c73b423821f9e29de9c` | 1 | 1 | 2026-12-11 | #50 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `feat/wr-92-telegram-login` | `c110ac18b519bc3e92ef70f4ae2c956113d8acde` | 4 | 4 | 2026-12-12 | #58 merged | يُهجر ويُحذف | رأس الفرع = رأس #58 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/wr-89-gateway-api` | `85111e7ce0640aed536888cb6f9899eb800c543f` | 5 | 5 | 2026-12-13 | #61 merged | يُهجر ويُحذف | رأس الفرع = رأس #61 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/wr-89-service-catalog` | `0611bf5305b45f65329829f86d7be83de9436bf6` | 1 | 0 | 2026-12-13 | #60 merged | يُهجر ويُحذف | رأس الفرع = رأس #60 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/wr-90-ratings-lifecycle` | `2a07a3af7daef9c17a164052f7704e217a5f0566` | 9 | 9 | 2026-12-13 | #59 merged | يُهجر ويُحذف | رأس الفرع = رأس #59 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/movepro-owner-decisions-docs` | `05cc90f9885a9c9df52b75bb4c706657a242e43f` | 4 | 3 | 2026-12-21 | #97 merged | يُهجر ويُحذف | رأس الفرع = رأس #97 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/service-catalog-db-test-clock` | `03160a1334630173ec437dada830c03678f1be16` | 3 | 3 | 2026-12-21 | #98 merged | يُهجر ويُحذف | رأس الفرع = رأس #98 المدموج (squash)؛ لا محتوى مفقود. |
| `gates/af-iso-02-retrigger-own-pr` | `89365aff9684c9f5e0b3bb22cb0716d6fb945b4a` | 3 | 2 | 2026-12-28 | #129 closed | يحتاج قرار مالك | #129 أُغلق «والفرع يُبقى» صراحةً؛ مستبدَل بـ#136. الحذف ينقض قرار الإبقاء. |
| `test/af-iso-03-shared` | `1617f3faaf3545f38625e38d7ca1679b49b7f364` | 1 | 1 | 2026-12-28 | #130 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `ci/doc-gate-engine-1.1.0-step2` | `705641b7e790969775a648553509df2750c14b55` | 8 | 6 | 2027-01-01 | #143 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `ci/doc-gate-engine-1.1.1-step1` | `798509b4a9e6e144865f9e38be8e7c6b94dfefeb` | 2 | 2 | 2027-01-02 | #144 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |

## tools (8)

| Branch | Head | Ahead | Unique | Oldest | PR | Verdict | Evidence |
|---|---|---|---|---|---|---|---|
| `fix/tool-plane-hardening` | `fbe7e3d5d15a93ad227e27133bf99a31788f9668` | 1 | 0 | 2026-12-09 | #1 merged | يُهجر ويُحذف | رأس الفرع = رأس #1 المدموج (squash)؛ لا محتوى مفقود. |
| `ci/actions-v7-dependabot` | `d6243bd91f5773ef5fc06b4d3f3b1ebba8752ef3` | 1 | 0 | 2026-12-10 | #3 merged | يُهجر ويُحذف | رأس الفرع = رأس #3 المدموج (squash)؛ لا محتوى مفقود. |
| `dependabot/npm_and_yarn/multi-60010efc71` | `9ddc495f1a166883a0942a248528cbbcb3044a34` | 1 | 1 | 2026-12-10 | #6 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `dependabot/npm_and_yarn/multi-c342b5d952` | `56ce35af641b03337c457175b46d04c27a9e012f` | 1 | 1 | 2026-12-10 | #8 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `dependabot/npm_and_yarn/multi-e5ff493c81` | `1c250ee82ded6667d8c37c1ce1c6d15e1d14e76a` | 1 | 1 | 2026-12-10 | #4 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `dependabot/npm_and_yarn/typescript-7.0.2` | `994e9b22987fca493da5e26d2f7b3ae5a7b3254b` | 1 | 1 | 2026-12-10 | #9 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `probe/kvm-firecracker` | `3018d5dab4438ce912254920310f8f0c6986e53e` | 1 | 1 | 2026-12-12 | — | يُهجر ويُحذف | بلا طلب، «temporary … not for merge». |
| `runner/firecracker-real-isolation` | `2873c93afb6071231f35ef057fd2dae0e917f78d` | 10 | 10 | 2026-12-12 | #20 merged | يُهجر ويُحذف | رأس الفرع = رأس #20 المدموج (squash)؛ لا محتوى مفقود. |

## market (14)

| Branch | Head | Ahead | Unique | Oldest | PR | Verdict | Evidence |
|---|---|---|---|---|---|---|---|
| `fix/clm-0576-attestation-verify-gate` | `d3e26d8ffdf5d9ffa3a5d7d637c71939f1e6b5c0` | 18 | 12 | 2026-10-16 | — | يحتاج قرار مالك | بلا طلب منذ 2026-10-26؛ آخر commit: «#730 stays HOLD until owner evidence» (تدوير لم يُنفّذ). |
| `demo/verifier-tamper` | `0c65530dc9ffe80c01ecacc460c4d821740e9266` | 2 | 2 | 2026-12-08 | #31 closed | يحتاج قرار مالك | #31 تجربة تلاعب رُفضت عمدًا، والفرع دليل على رفض البوابة. يُبقى ما لم يقرر المالك. |
| `reputation/rating-amend-retract` | `f2b161e6100ce9d5fb7984f3132809521624669c` | 4 | 4 | 2026-12-12 | #55 closed | يُهجر ويُحذف | #55 أُغلق: الخدمة مجمدة (ADR-076) والفشل حقيقي. |
| `docs/clm-0853-codeql-triage` | `e16a760c18baa4ee963793b0fd74bb68a5e152d7` | 7 | 2 | 2026-12-26 | #131 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `dependabot/npm_and_yarn/npm-minor-patch-4214e1bbff` | `611c9f7af9f39ef98b12d681d39cd983176debbd` | 5 | 4 | 2026-12-28 | #144 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `gov/clm-0877-codeowners-dead-path` | `8af22418e4e7c44aca43a7038927ad0429c12fd0` | 1 | 1 | 2026-12-28 | #149 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `ops/clm-0879-risk-0056-refuse-all-modes` | `6d685294512f367c10aaff5ecf0bdf399ef8c475` | 4 | 2 | 2026-12-28 | #151 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `sec/clm-0876-partners-timing-safe` | `19bf7c237cf866f2dc85d527bbcf7171c22777a7` | 10 | 6 | 2026-12-28 | #148 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `docs/clm-0891-production-migration-env-claim` | `609bccb4ecab6e02e7f5d984ae5cc6ba36f57d8e` | 6 | 4 | 2026-12-29 | #160 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `ops/clm-0889-risk-0060-probe-refuse` | `36fe0ae5aa65512cd9de9d15a1210c4ab7c5b182` | 6 | 4 | 2026-12-29 | #158 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `sec/service-ingress-rate-limit-batch1` | `4b5d8e04a101669b9db94827d06842ff5ba578bc` | 7 | 6 | 2026-12-30 | #169 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `ci/doc-gate-engine-1.1.0-step2` | `5f9f4a4a783d501728477fec130e922259f11aaf` | 8 | 7 | 2027-01-01 | #185 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `docs/clm-0926-codeql-outcome` | `50b317744b5b8208e0b25e3712535362743845b2` | 4 | 4 | 2027-01-01 | #186 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `ci/doc-gate-engine-1.1.1-step1` | `0141e4d10a370e07a500a6ab01aef7d2d635647c` | 2 | 2 | 2027-01-02 | #187 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |

## Totals

- يُهجر ويُحذف: 99
- يحتاج قرار مالك: 5
- يخالف قرار مالك — يُغلق ويُحذف: 2
- يُدمج عبر طلبه: 17

## إثباتُ الصفّين 61 و78 (شرطُ المراجع، الدورة 16)

الرقمانِ 61 و78 هما ترقيمُ جدولِ الفروعِ المئةِ المقترحِ حذفُها الذي سُلِّمَ للمالك. وهما في هذا الملفِّ صفّا `ci/f07c-slug-step2` (trust) و`ci/gate-pins` (move-pro) أعلاه.

### E-61: ‏`trust` · `ci/f07c-slug-step2` (`b3470278d4dd95732a831c046b839e900dc00e3e`)

ما يغيّرُه الفرع (FACT، `git diff origin/main...b3470278d4dd95732a831c046b839e900dc00e3e`): يستبدلُ `uxxxug/wasla-core` بـ`waslah-app/core`، و`uxxxug/wasla-move-pro` بـ`waslah-app/move-pro`، في `.github/workflows/`.

على `trust` `main` ‏`4dbb5f9e7e578e2ff4c2b2e72c056509d1ef096a`:

```
$ git grep -n "uxxxug/wasla" origin/main -- .github/workflows | wc -l
0
$ git grep -n -E "fetch (core|move-pro) waslah-app|repository: waslah-app/core" origin/main -- .github/workflows
origin/main:.github/workflows/ci.yml:58:          fetch core waslah-app/core e5b93e683dc6fb5b771fb71290aa0934344c26e8 "$RUNNER_TEMP/src/core" db/migrations/0023_trust_network.sql
origin/main:.github/workflows/ci.yml:59:          fetch move-pro waslah-app/move-pro 684aaa29b7408d1e2acddb658091c2d84c16b267 "$RUNNER_TEMP/src/move-pro" supabase/migrations
origin/main:.github/workflows/ci.yml:155:          repository: waslah-app/core
origin/main:.github/workflows/core-pin-freshness-warn.yml:20:        with: { repository: waslah-app/core, path: .wasla-core, fetch-depth: 0, persist-credentials: false }
```

فما يطلبُه الفرعُ قائمٌ على `main`، ولا إشارةَ فيها إلى المستودعاتِ القديمة.

### E-78: ‏`move-pro` · `ci/gate-pins` (`7b2de166f1a6b041638db69d244080af9bcb91b3`)

ما يغيّرُه الفرع (FACT):
- يثبّتُ `actions/checkout` و`actions/setup-node` على SHA كامل، بدلًا من `@v4`.
- يضيفُ الحارسَ `scripts/action-pins-check.sh` مع اختبارِه السالب.

على `move-pro` `main` ‏`dd0d63364470854fe59e8ef1ade21d00919c0a13`:

```
$ git grep -n -E "uses: actions/(checkout|setup-node)@" origin/main -- .github/workflows/doc-gate.yml .github/workflows/doc-gate-integrity.yml
origin/main:.github/workflows/doc-gate-integrity.yml:37:      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
origin/main:.github/workflows/doc-gate-integrity.yml:43:      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
origin/main:.github/workflows/doc-gate.yml:47:      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
origin/main:.github/workflows/doc-gate.yml:52:      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
origin/main:.github/workflows/doc-gate.yml:126:      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
origin/main:.github/workflows/doc-gate.yml:130:      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
$ git grep -n -E "uses: [^ ]+@v[0-9]" origin/main -- .github/workflows/doc-gate.yml .github/workflows/doc-gate-integrity.yml | wc -l
0
$ git grep -n "action-pins-check" origin/main -- .github/workflows/ci.yml
origin/main:.github/workflows/ci.yml:48:          bash scripts/action-pins-check.sh --self-test
origin/main:.github/workflows/ci.yml:49:          bash scripts/action-pins-check.sh
```

سيرا البوابةِ على `main` مثبَّتان على SHA كاملٍ بإصدارٍ أحدث (v7)، والحارسُ مع اختبارِه السالبِ يعملُ في `ci.yml`. فالفرعُ متجاوَز.

## إثباتُ الصفّ 26 وتصحيحُ حكمِه (شرطُ المراجع، الدورة 16)

**E-26: `ci/f07-core-slug-step2` @ `b355bd785caf92d1858b11133d6f3a12b11ecee9`.** السببُ المسجَّلُ سابقًا («سيرُ العملِ على main يسمّي `waslah-app/core`») **خاطئ**. أعدتُ التحقّقَ على core `main` `aebe0d473986164b126c5cb6e489a29d844864b4`:

```
$ git grep -c "waslah-app/core" origin/main -- .github/workflows
(لا مخرج: صفرُ مطابقة)
$ git grep -n "Canonical policy" origin/main -- .github/workflows
origin/main:.github/workflows/doc-gate-integrity.yml:2:# Canonical policy: uxxxug/wasla-core · docs/governance/DOCUMENTATION_RULE.md §4 · ADR 0023 (amendment 2)
origin/main:.github/workflows/doc-gate.yml:3:# Canonical policy: uxxxug/wasla-core · docs/governance/DOCUMENTATION_RULE.md
$ git diff --stat origin/main...origin/ci/f07-core-slug-step2
 .github/workflows/doc-gate-integrity.yml | 2 +-
 .github/workflows/doc-gate.yml           | 2 +-
 ROADMAP.md                               | 5 +++++
```

- الفرعُ يحملُ commitًا واحدًا. يغيّرُ سطرَ التعليقِ «Canonical policy» في ملفَّي البوّابةِ إلى `waslah-app/core`.
- هذا التغييرُ **غيرُ موجودٍ على main**. ولا طلبَ يحفظُ محتواه (`gh pr list --head ci/f07-core-slug-step2 --state all` ⇒ `[]`).
- فالحكمُ «يحتاج قرار مالك»، والفرعُ **مشطوبٌ من قائمةِ الحذف**. عددُ الفروعِ المقترحِ حذفُها صارَ 99.
- تغييرُ ملفِّ سيرِ عملِ البوّابةِ يمرُّ بخطوتَي البصمة. إن أرادَه المالك، فطلبٌ جديدٌ بخطوتين. وإلّا فيُحذَفُ بقرارٍ مسجَّل.

