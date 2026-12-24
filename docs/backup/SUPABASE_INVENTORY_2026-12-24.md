# جرد مراجع Supabase في المستودعات الخمسة — 2026-12-24

> النطاق: قراءة نصية للمستودعات فقط (`rg -ic supabase`، شاملًا الملفات المخفية، بدون `.git`). **لم يُتصل بأي مشروع
> Supabase.** أسماء الأسرار قُرئت من GitHub بأسمائها فقط؛ لم تُقرأ أي قيمة. لم يُحذف أو يُعدَّل أي سر أو workflow.
> القائمة الكاملة لكل ملف وتصنيفه: [`supabase-refs-2026-12-24.csv`](supabase-refs-2026-12-24.csv) (1094 ملفًا).

## 1. المستودعات والـcommits المفحوصة

| المستودع | commit | ملفات فيها مراجع |
|---|---|---|
| core | `339bfa74` | 20 |
| market | `4a2c7f1c` | 226 |
| move-pro | `abb4134f` | 845 |
| trust | `92adfdf5` | 3 |
| tools | `3225f564` | 0 |

## 2. التصنيف (عدد الملفات / عدد المراجع)

| التصنيف | core | market | move-pro | trust | tools |
|---|---|---|---|---|---|
| A إعدادات وشيفرة تشغيلية نشطة | 2 / 8 | 13 / 59 | 31 / 92 | — | — |
| B Workflows | — | 8 / 34 | 2 / 11 | 1 / 4 | — |
| B Scripts | 1 / 1 | 23 / 102 | 84 / 136 | — | — |
| D وثائق حالية | 13 / 26 | 18 / 109 | 43 / 236 | 2 / 4 | — |
| D قرارات (ADR/decision) | 1 / 1 | 10 / 44 | 53 / 101 | — | — |
| E أدلة تاريخية (يُحتفظ بها) | — | 151 / 578 | 352 / 966 | — | — |
| F اختبارات | 2 / 3 | 3 / 9 | 102 / 210 | — | — |
| G مخطط وهجرات (`supabase/migrations`) | 1 / 1 | — | 178 / 186 | — | — |

قاعدة التصنيف آلية (المسار)، ثم رُوجعت الملفات التشغيلية (A وB) يدويًا. ملفات التصنيف E تحت
`docs/12-testing/` و`docs/16-progress/` و`docs/evidence/` و`archive/` وما شابه: **أدلة تاريخية لا تُعدَّل ولا تُحذف**.

## 3. أسماء الأسرار (بدون قيم)

| المستودع | أسرار المستودع الظاهرة | المراجع في workflows |
|---|---|---|
| market | `BACKUP_PASSPHRASE`، `SUPABASE_DB_URL` | `SUPABASE_DB_URL` (`db-backup.yml`، `risk-0056-apply.yml`، `risk-0060-plaintext-probe.yml`)، `SUPABASE_TEST_DB_URL` (`db-backup-proof.yml`، `risk-0056-apply-proof.yml`)، `DR_REPLACEMENT_DB_URL` (`dr-replacement-restore.yml`، `risk-0067-dr-calibration.yml`)، `PRODUCTION_MIGRATION_DB_URL` (`risk-0056-apply*.yml`) |
| core، move-pro، trust، tools | لا شيء ظاهر | — |

- `SUPABASE_TEST_DB_URL` و`DR_REPLACEMENT_DB_URL` و`PRODUCTION_MIGRATION_DB_URL` غير ظاهرة كأسرار مستودع: إمّا أسرار
  منظمة أو Environment، أو غير موجودة. **BLOCKED_ACCESS:** قائمة أسرار المنظمة أعادت 403 لهذا الحساب.
- أسماء المتغيرات في الشيفرة: `SUPABASE_DB_URL` (الأكثر، 112 ملفًا في market)، `SUPABASE_TEST_DB_URL`، `SUPABASE_URL`،
  `SUPABASE_PUBLISHABLE_KEY`، `SUPABASE_ANON_KEY`، `SUPABASE_SERVICE_ROLE_KEY`، `SUPABASE_DATABASE_URL`،
  `SUPABASE_STORAGE_SECRET_KEY`.
- **لا يُحذف أي GitHub Secret.** الإزالة تكون للاعتماد في الشيفرة، والسر يبقى حتى قرار مالك.

## 4. الاعتمادات التشغيلية النشطة على Supabase

| # | المنتج | الاعتماد | الدليل | الحالة | الإجراء المقترح |
|---|---|---|---|---|---|
| S1 | market | **قاعدة الإنتاج** على مشروع مشروع Supabase لإنتاج Market (محجوز؛ المعرّف في مستودع market) (`database_mode: supabase_managed`) | `infra/environments/production/environment.json`، ADR-058، `docs/14-runbooks/DB_BACKUP_SECRETS.md` | VERIFIED (توثيقًا) | ترحيل القاعدة قرار مالك منفصل؛ خارج هذه المرحلة |
| S2 | market | **النسخ الاحتياطي الوحيد العامل للإنتاج**: `db-backup.yml`، cron `23 */3 * * *`، دور `wasla_backup_reader`، GPG متماثل بـ`BACKUP_PASSPHRASE`، GitHub Artifact 30/90 يومًا | `.github/workflows/db-backup.yml:60,115-116,190-211` | VERIFIED: آخر 12 تشغيلًا مجدولًا نجحت (آخرها 2026-12-24T01:35Z) | **BLOCKED_OWNER_DECISION** — يتعارض مع «لا اتصال بـمشروع Supabase لإنتاج Market (محجوز؛ المعرّف في مستودع market)» في التسليم. لم يُعطَّل لأنه الحماية الوحيدة للإنتاج. البديل: v2 بنفس الدور للقراءة، بوجهة مستقلة، بعد قرار |
| S3 | market | فجوات الجدولة: cron كل 3 ساعات، والتشغيلات الفعلية نحو 3 يوميًا (مثلًا 10:28Z→19:08Z = 8.7 ساعة) | `gh run list --workflow db-backup.yml` | VERIFIED | RPO الفعلي يتجاوز هدف 6 ساعات أحيانًا؛ GitHub schedule ليس مجدولًا موثوقًا للنسخ |
| S4 | market | workflows يدوية على الإنتاج/DR: `risk-0056-apply.yml`، `risk-0060-plaintext-probe.yml`، `risk-0067-dr-calibration.yml` (رابط pooler مكتوب في الملف بكلمة مرور وهمية `x`)، `dr-replacement-restore.yml` (مشروع DR مشروع Supabase لـDR في Market (المعرّف في الـworkflow نفسه)) | الملفات نفسها | VERIFIED (workflow_dispatch فقط) | تبقى؛ لا تُشغَّل في هذه المرحلة |
| S5 | market | TLS مثبّت على CA الخاص بـSupabase | `packages/resilience/src/pg-guard.ts:66`، `infra/tls/supabase-root-2021-ca.pem.sha256` | VERIFIED | عند تغيير المزوّد: CA قابل للإعداد |
| S6 | market | Render/Terraform يمرّر `SUPABASE_*` | `infra/terraform/render.tf`، `variables.tf`، `infra/secrets/secret-inventory.json` | HISTORICAL/frozen (Render مستبعد، CLM-0632) | لا تغيير |
| S7 | move-pro | **منصة التشغيل** نفسها: الإعداد يشترط `SUPABASE_URL` و`SUPABASE_SERVICE_ROLE_KEY` | `packages/shared/config/index.ts:508-509,664` | VERIFIED (شيفرة) | استبدال بواجهة `OBJECT_STORAGE_*`/`DATABASE_URL` محايدة — قرار منتج، خارج هذه المرحلة |
| S8 | move-pro | Supabase Storage API للمرفقات والرفع الموقّع | `packages/infrastructure/storage/{signed-upload,signed-read,object-existence-checker,…}.ts` | VERIFIED (شيفرة) | ملفات المستخدمين ليست ضمن نسخ القاعدة؛ تحتاج خطة نسخ كائنات مستقلة |
| S9 | move-pro | كشف pooler الخاص بـSupabase في عميل القاعدة | `packages/infrastructure/db/client.ts` | VERIFIED (شيفرة) | يبقى إلى حين ترحيل |
| S10 | move-pro | نسخ يومي **غير مشفّر** إلى Google Drive/محلي مع **حذف تلقائي** (`BACKUP_RETENTION_COUNT`=14) | `apps/workers/src/jobs/backup-database.ts:113-180`، `apps/workers/src/container.ts:289,447-452` | VERIFIED (شيفرة)؛ التشغيل في الإنتاج NOT VERIFIED | يخالف العقد (§3، §4 في ADR 0040): يُستبدل بـv2؛ اقتراح PR في move-pro بعد مراجعة المالك |
| S11 | move-pro | مخطط في `supabase/migrations` (181 ملفًا) وخطوات CI تفترض أدوار Supabase | `.github/workflows/ci.yml` | VERIFIED | اسم مسار؛ لا اتصال. يبقى |
| S12 | trust | CI يجلب `supabase/migrations` من move-pro لفحوص عابرة | `.github/workflows/ci.yml` | VERIFIED | مسار فقط؛ لا اعتماد تشغيلي |
| S13 | core | `contracts/registry.json` يشير إلى ملفات `supabase/migrations/...` في move-pro؛ `deploy/stack` يذكر «bun + Supabase» لـmove-pro | الملفات | VERIFIED | مسارات مرجعية؛ لا اعتماد تشغيلي |
| — | tools | لا مراجع | — | VERIFIED | — |

## 5. ما يجب الاحتفاظ به كدليل تاريخي

- كل ملفات التصنيف E في market (151) وmove-pro (352).
- سجلات تشغيل `db-backup.yml` وartifacts الحالية حتى انتهاء مدتها (لا حذف يدوي).
- وثائق القرارات (ADR-058 في market، قرارات move-pro) — تُضاف إليها ملاحظات «superseded» عند القرار، لا تُحذف.
- `infra/tls/supabase-root-2021-ca.pem.sha256` وملفات Terraform المجمّدة.

## 6. ما لم يُفحص

- محتوى قواعد Supabase وحجمها (ممنوع الاتصال).
- أسرار المنظمة وأسرار Environments (403).
- هل job النسخ في move-pro مفعّل في بيئة تشغيل فعلية (لا وصول للبيئة).
- مراجع بأسماء لا تحتوي «supabase» (مثل روابط pooler بلا الكلمة) — الاعتماد على الكلمة فقط.
