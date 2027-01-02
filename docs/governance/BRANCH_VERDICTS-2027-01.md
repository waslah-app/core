# Branch verdicts — WASLA organisation, 2027-01-02 (Task 5b)

For every remote branch with commits ahead of `main` after Task 5a. Columns: commits ahead (`git rev-list --count`), unique patches (`git cherry` `+`), date of the oldest commit not on `main`, the PR, and the verdict with its evidence. Sorted oldest first. **No branch in this table has been deleted.** Deleting a branch from the "delete" rows waits for this PR to be reviewed.

Rules applied: an open PR means the branch follows its PR. A merged PR whose head is the branch head, or an ancestor of it, means a squash-merge with nothing lost, so the branch is deleted. A closed PR with a written reason for superseding is deleted. A branch with no PR is judged on its content. Anything that was deliberately kept, or that needs an operational decision, gets «يحتاج قرار مالك».

## core (40)

| Branch | Head | Ahead | Unique | Oldest | PR | Verdict | Evidence |
|---|---|---|---|---|---|---|---|
| `feat/i1-identity-link` | `6577b78119ba` | 3 | 0 | 2026-12-04 | #59 merged | يُهجر ويُحذف | رأس الفرع = رأس #59 المدموج (squash)؛ لا محتوى مفقود. |
| `dependabot/docker/node-26-bookworm-slim` | `5e6168e617fc` | 4 | 2 | 2026-12-06 | #72 merged | يُهجر ويُحذف | رأس الفرع = رأس #72 المدموج (squash)؛ لا محتوى مفقود. |
| `dependabot/npm_and_yarn/typescript-7.0.2` | `00d5d2f175f0` | 1 | 1 | 2026-12-06 | #78 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `ci/pin-actions-to-sha` | `c2c14b1304c4` | 5 | 4 | 2026-12-07 | #85 merged | يُهجر ويُحذف | رأس الفرع = رأس #85 المدموج (squash)؛ لا محتوى مفقود. |
| `ci/pin-actions-to-sha-gates` | `03dbb0d14ac0` | 4 | 2 | 2026-12-07 | #86 merged | يُهجر ويُحذف | رأس الفرع = رأس #86 المدموج (squash)؛ لا محتوى مفقود. |
| `dependabot/npm_and_yarn/npm-minor-patch-5f1949c804` | `7e97341f5ff1` | 1 | 1 | 2026-12-07 | #75 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `ci/integrity-1.2.1-step2` | `91cbf7bee1a9` | 2 | 1 | 2026-12-10 | #100 merged | يُهجر ويُحذف | رأس الفرع = رأس #100 المدموج (squash)؛ لا محتوى مفقود. |
| `ci/pin-integrity-1.2.1-step1` | `66654156e4b7` | 1 | 0 | 2026-12-10 | #99 merged | يُهجر ويُحذف | رأس الفرع = رأس #99 المدموج (squash)؛ لا محتوى مفقود. |
| `dependabot/github_actions/actions/setup-node-7` | `3d0be4dcc2e5` | 1 | 1 | 2026-12-10 | #73 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `docs/integration-matrix-11-rows` | `b18fa4b4f150` | 1 | 0 | 2026-12-12 | #121 merged | يُهجر ويُحذف | رأس الفرع = رأس #121 المدموج (squash)؛ لا محتوى مفقود. |
| `finance-policy-layer-adr-0029` | `c24d3fda537e` | 1 | 0 | 2026-12-12 | #117 merged | يُهجر ويُحذف | رأس الفرع = رأس #117 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/policy-engine-safe-range` | `99668365270a` | 1 | 0 | 2026-12-12 | #120 merged | يُهجر ويُحذف | رأس الفرع = رأس #120 المدموج (squash)؛ لا محتوى مفقود. |
| `ops/backup-dr-integration-stack` | `0164073f892a` | 4 | 4 | 2026-12-12 | #119 merged | يُهجر ويُحذف | رأس الفرع = رأس #119 المدموج (squash)؛ لا محتوى مفقود. |
| `ops/multi-site-backup-dr-integration` | `5df0af391b60` | 1 | 1 | 2026-12-12 | — | يحتاج قرار مالك | بلا طلب، commit واحد «wip» لخط نسخ احتياطي متعدد المواقع. عمل تشغيلي قد يكون مطلوبًا؛ لا يُحذف بلا قرار. |
| `feat/finance-books-ledger` | `60e7bb395f49` | 1 | 0 | 2026-12-13 | #126 merged | يُهجر ويُحذف | رأس الفرع = رأس #126 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/finance-charge-engine` | `dc4e518bfd83` | 1 | 0 | 2026-12-13 | #132 merged | يُهجر ويُحذف | رأس الفرع = رأس #132 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/geography-bilingual-provenance` | `20921bbac1b2` | 1 | 0 | 2026-12-13 | #122 merged | يُهجر ويُحذف | رأس الفرع = رأس #122 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/trust-event-ingress` | `af1f7100425e` | 1 | 0 | 2026-12-13 | #128 merged | يُهجر ويُحذف | رأس الفرع = رأس #128 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/account-link-race` | `1d40cfccdfb4` | 3 | 3 | 2026-12-13 | #118 merged | يُهجر ويُحذف | رأس الفرع = رأس #118 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/discount-exceeds-base` | `74204aa7b305` | 1 | 0 | 2026-12-13 | #125 merged | يُهجر ويُحذف | رأس الفرع = رأس #125 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/dr-drill-tamper-flake` | `40397a310a5b` | 1 | 0 | 2026-12-13 | #127 merged | يُهجر ويُحذف | رأس الفرع = رأس #127 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/fk-parity-country-probe` | `91bd919aa82b` | 1 | 0 | 2026-12-13 | #124 merged | يُهجر ويُحذف | رأس الفرع = رأس #124 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/npm-scripts-compiled` | `7e49c303139e` | 1 | 0 | 2026-12-13 | #123 merged | يُهجر ويُحذف | رأس الفرع = رأس #123 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/trust-registry-relay` | `7c5c78f319ff` | 2 | 2 | 2026-12-13 | #129 merged | يُهجر ويُحذف | رأس الفرع = رأس #129 المدموج (squash)؛ لا محتوى مفقود. |
| `registry/trust-relay-ops` | `5077c4558c37` | 1 | 0 | 2026-12-13 | #133 merged | يُهجر ويُحذف | رأس الفرع = رأس #133 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/identity-register-race` | `f0d6acb80e48` | 4 | 2 | 2026-12-14 | #141 closed | يُهجر ويُحذف | #141 مستبدَل بـ#151 المدموج. |
| `ci/f07-core-slug-step2` | `b355bd785caf` | 1 | 1 | 2026-12-15 | — | يُهجر ويُحذف | بلا طلب؛ سير العمل على main يسمّي `waslah-app/core` (grep). |
| `gov/codeowners-xuuux-voox` | `9f823191fdd0` | 8 | 1 | 2026-12-15 | #146 closed | يخالف قرار مالك — يُغلق ويُحذف | #146 أُغلق: قاعدة مالك وحيد تخالف قرار §6.1 (أربعة مالكين). مستبدَل بـ#177. |
| `fix/identity-legacy-conflict` | `c1848a3800d4` | 11 | 6 | 2026-12-16 | #152 closed | يخالف قرار مالك — يُغلق ويُحذف | FACT: يضيف `findIdentityByLegacy` ويقرأ `input.legacy_id`/`source_system` في `POST /v1/identities`؛ ADR 0037 يزيل ذلك. #152 أُغلق مستبدَلًا بـ#179. |
| `fix/core-runtime-least-privilege` | `359dd9fac964` | 2 | 2 | 2026-12-17 | #168 closed | يُهجر ويُحذف | #168 مستبدَل بـ#149 المدموج؛ الدور `wasla_core_app` على main. |
| `test/erasure-redaction-assertion` | `cfb42bc656ab` | 1 | 0 | 2026-12-19 | #176 merged | يُهجر ويُحذف | رأس الفرع = رأس #176 المدموج (squash)؛ لا محتوى مفقود. |
| `dependabot/npm_and_yarn/npm-minor-patch-a57df71bf8` | `47fc4370a8ae` | 2 | 2 | 2026-12-21 | #182 merged | يُهجر ويُحذف | رأس الفرع = رأس #182 المدموج (squash)؛ لا محتوى مفقود. |
| `docs/execution-state-superseded` | `1a9354030870` | 1 | 0 | 2026-12-21 | #183 merged | يُهجر ويُحذف | رأس الفرع = رأس #183 المدموج (squash)؛ لا محتوى مفقود. |
| `docs/backup-phase-1-inventory` | `5d80c170fab2` | 3 | 3 | 2026-12-24 | #194 merged | يُهجر ويُحذف | رأس الفرع = رأس #194 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/backup-kit-v2` | `0a49c7b8160f` | 7 | 6 | 2026-12-24 | #193 merged | يُهجر ويُحذف | رأس الفرع = رأس #193 المدموج (squash)؛ لا محتوى مفقود. |
| `gates/doc-gate-1.0.1-step2` | `09c0bacff17d` | 1 | 1 | 2026-12-27 | — | يُهجر ويُحذف | كسابقه. |
| `dependabot/docker/node-91800df` | `b76a73a6ecff` | 5 | 3 | 2026-12-28 | #212 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `gates/doc-gate-1.0.1-bytes` | `9703bae1f6e9` | 1 | 1 | 2026-12-28 | — | يُهجر ويُحذف | بلا طلب؛ محرك 1.0.1 تجاوزه 1.1.0 على main و1.1.1 في #222/#223. |
| `gates/doc-gate-1.1.1-step1` | `0530340031d4` | 1 | 1 | 2027-01-02 | #222 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `gates/doc-gate-1.1.1-step2` | `f85111905f48` | 2 | 2 | 2027-01-02 | #223 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |

## trust (35)

| Branch | Head | Ahead | Unique | Oldest | PR | Verdict | Evidence |
|---|---|---|---|---|---|---|---|
| `ci/bump-checkout-setupnode-v7` | `a422962ff268` | 1 | 1 | 2026-12-07 | #29 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `ci/pin-all-actions` | `147e51151055` | 4 | 4 | 2026-12-07 | #34 merged | يُهجر ويُحذف | رأس الفرع = رأس #34 المدموج (squash)؛ لا محتوى مفقود. |
| `dependabot/github_actions/actions/setup-node-7` | `4225d5742098` | 1 | 1 | 2026-12-07 | #15 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `dependabot/npm_and_yarn/vitest-5.1.2` | `480964ae1f98` | 1 | 1 | 2026-12-07 | #16 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `gates/pin-checkout-setupnode-v7` | `b6624c8b9c1f` | 1 | 1 | 2026-12-07 | #19 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `gates/pin-v7-hashes` | `712c05c43857` | 1 | 1 | 2026-12-07 | #28 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `gates/pins-all-workflows` | `8ba387752849` | 2 | 2 | 2026-12-07 | #33 merged | يُهجر ويُحذف | رأس الفرع = رأس #33 المدموج (squash)؛ لا محتوى مفقود. |
| `gates/private-repo-auth` | `c2637f6c4fc4` | 1 | 1 | 2026-12-07 | #21 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `gate/trust-public-perms-pins1` | `f1596a49f4c6` | 5 | 5 | 2026-12-08 | #41 merged | يُهجر ويُحذف | #41 مدموج؛ رأس الطلب سلف للفرع، والزائد commit دمج من main. |
| `gate/trust-public-perms2` | `39d36fb0a3c3` | 8 | 7 | 2026-12-08 | #42 merged | يُهجر ويُحذف | #42 مدموج؛ الزائد دمج main فقط. |
| `test/trust-ownership-negative` | `8d44c86f1e43` | 2 | 1 | 2026-12-08 | #43 merged | يُهجر ويُحذف | رأس الفرع = رأس #43 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/tr5-data-export` | `10e497763f1f` | 3 | 1 | 2026-12-09 | #44 merged | يُهجر ويُحذف | رأس الفرع = رأس #44 المدموج (squash)؛ لا محتوى مفقود. |
| `ci/core-live-job` | `c09328f814cb` | 2 | 2 | 2026-12-10 | #50 merged | يُهجر ويُحذف | رأس الفرع = رأس #50 المدموج (squash)؛ لا محتوى مفقود. |
| `ci/pin-integrity-1.2.1-step1` | `951b45f16902` | 1 | 0 | 2026-12-10 | #51 merged | يُهجر ويُحذف | رأس الفرع = رأس #51 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/tr-9-verification` | `cc7ea9c6eb5f` | 1 | 0 | 2026-12-12 | #73 merged | يُهجر ويُحذف | رأس الفرع = رأس #73 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/trust-tr8-hardening` | `9275948a921b` | 1 | 0 | 2026-12-12 | #71 merged | يُهجر ويُحذف | رأس الفرع = رأس #71 المدموج (squash)؛ لا محتوى مفقود. |
| `gates/core-pin-e86dcbf` | `26c6e18f1c83` | 1 | 0 | 2026-12-12 | #74 merged | يُهجر ويُحذف | رأس الفرع = رأس #74 المدموج (squash)؛ لا محتوى مفقود. |
| `apps/flutter-trust` | `3d79a3631dc3` | 5 | 5 | 2026-12-13 | #72 merged | يُهجر ويُحذف | رأس الفرع = رأس #72 المدموج (squash)؛ لا محتوى مفقود. |
| `chore/repo-hygiene` | `e4ee1916de30` | 1 | 0 | 2026-12-13 | #81 merged | يُهجر ويُحذف | رأس الفرع = رأس #81 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/core-pin-0453cb3` | `449b8069d566` | 1 | 0 | 2026-12-13 | #80 merged | يُهجر ويُحذف | رأس الفرع = رأس #80 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/outbox-relay` | `3d460e8d08ee` | 1 | 0 | 2026-12-13 | #78 merged | يُهجر ويُحذف | رأس الفرع = رأس #78 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/outbox-relay-ops` | `ffd2b81c2bd2` | 1 | 0 | 2026-12-13 | #82 merged | يُهجر ويُحذف | رأس الفرع = رأس #82 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/tr10-contact-otp-core-links` | `a3dd71166814` | 2 | 2 | 2026-12-13 | #76 merged | يُهجر ويُحذف | رأس الفرع = رأس #76 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/tr8-atomic-attempt-limits` | `20dbf53a01a0` | 1 | 0 | 2026-12-13 | #75 merged | يُهجر ويُحذف | رأس الفرع = رأس #75 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/tr8-p4-throttle-nfkc` | `f081f3f8035b` | 1 | 0 | 2026-12-13 | #77 merged | يُهجر ويُحذف | رأس الفرع = رأس #77 المدموج (squash)؛ لا محتوى مفقود. |
| `gov/ci-pin-0453cb3` | `65a931059502` | 1 | 0 | 2026-12-13 | #79 merged | يُهجر ويُحذف | رأس الفرع = رأس #79 المدموج (squash)؛ لا محتوى مفقود. |
| `ci/f07c-slug-step2` | `b3470278d4dd` | 1 | 1 | 2026-12-15 | — | يُهجر ويُحذف | بلا طلب؛ سير العمل على main يجلب من `waslah-app` (grep). |
| `ops/trust-local-hosting` | `2e31c28ee191` | 11 | 5 | 2026-12-17 | #107 merged | يُهجر ويُحذف | رأس الفرع = رأس #107 المدموج (squash)؛ لا محتوى مفقود. |
| `gates/pin-ci-core-179` | `64a840537187` | 3 | 0 | 2026-12-19 | #112 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `test/issue-36-device-matrix` | `12bd5b5268ff` | 2 | 2 | 2026-12-21 | #119 merged | يُهجر ويُحذف | رأس الفرع = رأس #119 المدموج (squash)؛ لا محتوى مفقود. |
| `test/af-prearrival-139` | `ee8fa4846adb` | 1 | 1 | 2026-12-28 | — | يُهجر ويُحذف | فرع اختبار لقياس DIR-09 §3 بلا طلب؛ القياس مسجل على trust#139. |
| `gates/doc-gate-integrity-commit-status` | `453348686216` | 2 | 0 | 2026-12-29 | #143 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `gates/doc-gate-integrity-status-pins` | `c65c10e96ac8` | 1 | 0 | 2026-12-29 | #142 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `ci/doc-gate-engine-1.1.0-step2` | `dde866104ca4` | 5 | 4 | 2027-01-01 | #151 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `ci/doc-gate-engine-1.1.1-step1` | `a0d5f5501d70` | 1 | 1 | 2027-01-02 | #152 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |

## move-pro (26)

| Branch | Head | Ahead | Unique | Oldest | PR | Verdict | Evidence |
|---|---|---|---|---|---|---|---|
| `dependabot/npm_and_yarn/apps/miniapp/preact-11.2.0` | `d3b0e25bebc2` | 2 | 2 | 2026-12-05 | #5 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `dependabot/npm_and_yarn/apps/miniapp/preact-render-to-string-6.8.3` | `58605b334387` | 2 | 2 | 2026-12-05 | #6 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `dependabot/npm_and_yarn/preact-11.2.0` | `d2de7b78c045` | 2 | 2 | 2026-12-05 | #7 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `feat/core-live-interop` | `02dee07adc1f` | 2 | 2 | 2026-12-05 | #8 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `feat/identity-linked` | `fccffacc0790` | 3 | 3 | 2026-12-05 | #9 merged | يُهجر ويُحذف | رأس الفرع = رأس #9 المدموج (squash)؛ لا محتوى مفقود. |
| `dependabot/npm_and_yarn/preact-render-to-string-6.8.3` | `296444a49c39` | 2 | 2 | 2026-12-06 | #3 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `docs/backup-dr-evidence-review-20261206` | `897ac3e28fe5` | 1 | 1 | 2026-12-06 | #14 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `docs/d2-identity-link-evidence` | `e601122863a3` | 11 | 8 | 2026-12-06 | #19 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `feat/p1-7-identity-link-roundtrip` | `98516496ab86` | 6 | 5 | 2026-12-06 | #16 merged | يُهجر ويُحذف | رأس الفرع = رأس #16 المدموج (squash)؛ لا محتوى مفقود. |
| `gate/dependency-policy` | `66f8a4ddd960` | 1 | 1 | 2026-12-06 | #17 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `ci/gate-pins` | `7b2de166f1a6` | 1 | 1 | 2026-12-07 | — | يُهجر ويُحذف | بلا طلب منذ 2026-12-07؛ تثبيت سيرَي البوابة موجود على main بآلية لاحقة. |
| `dependabot/github_actions/actions/download-artifact-8.0.2` | `8c3e0e91a314` | 1 | 1 | 2026-12-07 | #31 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `design/move-marketplace` | `faf5c4911894` | 3 | 3 | 2026-12-07 | #23 merged | يُهجر ويُحذف | رأس الفرع = رأس #23 المدموج (squash)؛ لا محتوى مفقود. |
| `docs/p13-plan-consistency` | `a8e0078c9dd9` | 2 | 2 | 2026-12-08 | #37 merged | يُهجر ويُحذف | رأس الفرع = رأس #37 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/wr-83-claim-requires-verified-driver` | `37cf11878dc9` | 1 | 0 | 2026-12-08 | #38 merged | يُهجر ويُحذف | رأس الفرع = رأس #38 المدموج (squash)؛ لا محتوى مفقود. |
| `docs/payment-providers-guide` | `dc03f523fc7e` | 1 | 1 | 2026-12-11 | #50 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `feat/wr-92-telegram-login` | `c110ac18b519` | 4 | 4 | 2026-12-12 | #58 merged | يُهجر ويُحذف | رأس الفرع = رأس #58 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/wr-89-gateway-api` | `85111e7ce064` | 5 | 5 | 2026-12-13 | #61 merged | يُهجر ويُحذف | رأس الفرع = رأس #61 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/wr-89-service-catalog` | `0611bf5305b4` | 1 | 0 | 2026-12-13 | #60 merged | يُهجر ويُحذف | رأس الفرع = رأس #60 المدموج (squash)؛ لا محتوى مفقود. |
| `feat/wr-90-ratings-lifecycle` | `2a07a3af7dae` | 9 | 9 | 2026-12-13 | #59 merged | يُهجر ويُحذف | رأس الفرع = رأس #59 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/movepro-owner-decisions-docs` | `05cc90f9885a` | 4 | 3 | 2026-12-21 | #97 merged | يُهجر ويُحذف | رأس الفرع = رأس #97 المدموج (squash)؛ لا محتوى مفقود. |
| `fix/service-catalog-db-test-clock` | `03160a133463` | 3 | 3 | 2026-12-21 | #98 merged | يُهجر ويُحذف | رأس الفرع = رأس #98 المدموج (squash)؛ لا محتوى مفقود. |
| `gates/af-iso-02-retrigger-own-pr` | `89365aff9684` | 3 | 2 | 2026-12-28 | #129 closed | يحتاج قرار مالك | #129 أُغلق «والفرع يُبقى» صراحةً؛ مستبدَل بـ#136. الحذف ينقض قرار الإبقاء. |
| `test/af-iso-03-shared` | `1617f3faaf35` | 1 | 1 | 2026-12-28 | #130 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `ci/doc-gate-engine-1.1.0-step2` | `705641b7e790` | 8 | 6 | 2027-01-01 | #143 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `ci/doc-gate-engine-1.1.1-step1` | `798509b4a9e6` | 2 | 2 | 2027-01-02 | #144 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |

## tools (8)

| Branch | Head | Ahead | Unique | Oldest | PR | Verdict | Evidence |
|---|---|---|---|---|---|---|---|
| `fix/tool-plane-hardening` | `fbe7e3d5d15a` | 1 | 0 | 2026-12-09 | #1 merged | يُهجر ويُحذف | رأس الفرع = رأس #1 المدموج (squash)؛ لا محتوى مفقود. |
| `ci/actions-v7-dependabot` | `d6243bd91f57` | 1 | 0 | 2026-12-10 | #3 merged | يُهجر ويُحذف | رأس الفرع = رأس #3 المدموج (squash)؛ لا محتوى مفقود. |
| `dependabot/npm_and_yarn/multi-60010efc71` | `9ddc495f1a16` | 1 | 1 | 2026-12-10 | #6 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `dependabot/npm_and_yarn/multi-c342b5d952` | `56ce35af641b` | 1 | 1 | 2026-12-10 | #8 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `dependabot/npm_and_yarn/multi-e5ff493c81` | `1c250ee82ded` | 1 | 1 | 2026-12-10 | #4 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `dependabot/npm_and_yarn/typescript-7.0.2` | `994e9b22987f` | 1 | 1 | 2026-12-10 | #9 closed | يُهجر ويُحذف | طلب Dependabot مغلق بلا دمج؛ Dependabot يعيد فتحه إن بقيت الترقية مستحقة. |
| `probe/kvm-firecracker` | `3018d5dab443` | 1 | 1 | 2026-12-12 | — | يُهجر ويُحذف | بلا طلب، «temporary … not for merge». |
| `runner/firecracker-real-isolation` | `2873c93afb60` | 10 | 10 | 2026-12-12 | #20 merged | يُهجر ويُحذف | رأس الفرع = رأس #20 المدموج (squash)؛ لا محتوى مفقود. |

## market (14)

| Branch | Head | Ahead | Unique | Oldest | PR | Verdict | Evidence |
|---|---|---|---|---|---|---|---|
| `fix/clm-0576-attestation-verify-gate` | `d3e26d8ffdf5` | 18 | 12 | 2026-10-16 | — | يحتاج قرار مالك | بلا طلب منذ 2026-10-26؛ آخر commit: «#730 stays HOLD until owner evidence» (تدوير لم يُنفّذ). |
| `demo/verifier-tamper` | `0c65530dc9ff` | 2 | 2 | 2026-12-08 | #31 closed | يحتاج قرار مالك | #31 تجربة تلاعب رُفضت عمدًا، والفرع دليل على رفض البوابة. يُبقى ما لم يقرر المالك. |
| `reputation/rating-amend-retract` | `f2b161e6100c` | 4 | 4 | 2026-12-12 | #55 closed | يُهجر ويُحذف | #55 أُغلق: الخدمة مجمدة (ADR-076) والفشل حقيقي. |
| `docs/clm-0853-codeql-triage` | `e16a760c18ba` | 7 | 2 | 2026-12-26 | #131 closed | يُهجر ويُحذف | الطلب مغلق بسبب مكتوب (مستبدَل)؛ انظر آخر تعليق. |
| `dependabot/npm_and_yarn/npm-minor-patch-4214e1bbff` | `611c9f7af9f3` | 5 | 4 | 2026-12-28 | #144 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `gov/clm-0877-codeowners-dead-path` | `8af22418e4e7` | 1 | 1 | 2026-12-28 | #149 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `ops/clm-0879-risk-0056-refuse-all-modes` | `6d685294512f` | 4 | 2 | 2026-12-28 | #151 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `sec/clm-0876-partners-timing-safe` | `19bf7c237cf8` | 10 | 6 | 2026-12-28 | #148 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `docs/clm-0891-production-migration-env-claim` | `609bccb4ecab` | 6 | 4 | 2026-12-29 | #160 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `ops/clm-0889-risk-0060-probe-refuse` | `36fe0ae5aa65` | 6 | 4 | 2026-12-29 | #158 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `sec/service-ingress-rate-limit-batch1` | `4b5d8e04a101` | 7 | 6 | 2026-12-30 | #169 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `ci/doc-gate-engine-1.1.0-step2` | `5f9f4a4a783d` | 8 | 7 | 2027-01-01 | #185 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `docs/clm-0926-codeql-outcome` | `50b317744b5b` | 4 | 4 | 2027-01-01 | #186 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |
| `ci/doc-gate-engine-1.1.1-step1` | `0141e4d10a37` | 2 | 2 | 2027-01-02 | #187 open | يُدمج عبر طلبه | الطلب مفتوح؛ الحكم يتبع مراجعته. |

## Totals

- يُهجر ويُحذف: 100
- يحتاج قرار مالك: 4
- يخالف قرار مالك — يُغلق ويُحذف: 2
- يُدمج عبر طلبه: 17
