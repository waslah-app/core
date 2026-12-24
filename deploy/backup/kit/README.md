# عُدّة النسخ الاحتياطي v2 — عقدٌ مستقلٌّ عن محرّك القاعدة ومزوّد التخزين

> الحالة: **PARTIALLY VERIFIED** — مُثبَتة محليًا وفي CI على بيانات اصطناعية فقط. لم تُشغَّل على أي قاعدة
> حقيقية، ولم تكتب إلى Neon ولا إلى أي مزوّد خارجي. القرار المعماري: `docs/adr/0040-product-neutral-backup-contract.md`
> (core#194). المسار القائم `deploy/backup/*.sh` (manifest v1) لم يتغيّر ويظل هو المُشغَّل في `backup-dr`.

## الأجزاء الأربعة

| الجزء | الملف | المسؤولية | ما لا يفعله |
|---|---|---|---|
| Backup Engine | `engine.mjs` | يطلب الـdump من المحوّل، يشفّره بـ`age` أثناء التدفق، يحسب sha256، يرفع إلى كل وجهة ثم يقرأ ويطابق الـhash، يكتب manifest v2 مع إيصالات | لا يعرف SQL ولا HTTP |
| Database Adapters | `adapters/postgres.mjs`، `adapters/file-snapshot.mjs` | dump متّسق داخل snapshot واحد + جرد (عدد صفوف وhash لكل جدول) + بصمة مخطط + رأس الهجرات + استعادة إلى هدف **جديد** | لا يكتب في المصدر؛ يرفض دورًا يملك INSERT/UPDATE/DELETE/TRUNCATE |
| Storage Adapters | `storage/local.mjs`، `storage/s3.mjs` (ملفّا تعريف `neon` و`generic`) | `put` (create-only) و`get` و`head` و`list`، ويُعلن قدراته الفعلية | **لا يوجد `delete`** — الاحتفاظ والحذف قرار مالك غير متّخذ |
| Restore Verifier | `verifier.mjs` | يجلب، يطابق sha256 مع الـmanifest، يفك التشفير، يستعيد إلى قاعدة/مجلد جديد، يقارن الجرد والمخطط ورأس الهجرات، يقيس التوقيتات، ويكتب سجل تحقق create-only اختياريًا | لا يستعيد فوق قاعدة موجودة |

إضافة محرّك آخر (MySQL مثلًا) = محوّل قاعدة جديد بنفس الواجهة. إضافة مزوّد = محوّل تخزين جديد يُعلن قدراته بصدق.
الواجهات موثّقة في رأس `contract.mjs`.

## Manifest v2

`format: wasla-backup-manifest/2`. يحمل فقط: `backup_id`، `product` (أحد `core|market|move-pro|trust|tools`)،
`service`، `source_id` (معرّف قصير غير سري)، المحرّك ونسخته وصيغة الـdump، `schema_hash`، `migration_head`
(أو سبب غيابه)، `snapshot_consistent`، معرّفات مفاتيح `age` (بصمة sha256 للمفتاح العام، لا المفتاح)، sha256
وحجم النص المشفّر، الجرد، إيصال لكل وجهة مع قدراتها المعلنة وتطابق القراءة، والتوقيتات.
`validateManifest()` يرفض أي manifest يحتوي ما يشبه رابط اتصال أو كلمة مرور أو مفتاحًا.

مسار الكائنات داخل الوجهة: `<product>/<service>/<backup_id>.dump.age` و`.manifest.json` و`.verify-<ts>.json`.

## ملف تعريف Neon — ما لا يُفترض

مكتوب وفق [توافق S3 لدى Neon](https://neon.com/docs/storage/s3-compatibility) (قُرئ 2026-12-24):
path-style وSigV4 فقط؛ Put/Get/Head/ListObjectsV2 مدعومة.

| القدرة | القيمة المعلنة | السبب |
|---|---|---|
| `worm` | `false` | Object Lock «enforcement is limited» |
| `versioning` / `lifecycle` | `false` | «stored but not enforced» |
| `multi_region` | `false` | التكرار يعيد 501، والـbucket مرتبط بفرع ومنطقة واحدة |
| `create_only` | `best-effort` | `If-None-Match` غير موثّق: HEAD قبل PUT ويُرسل الرأس على أي حال؛ كاتبان متزامنان قد يتسابقان |

يرفض المحوّل الـbucket `uploads` مع ملف تعريف `neon`: ليس وجهة نسخ معتمدة. التشفير يتم لدى العميل (`age`)
قبل الرفع، فلا يُعتمد على تشفير المزوّد.

## التشغيل

الإعداد بالبيئة فقط، بأسماء محايدة (لا `SUPABASE_*` ولا `NEON_*`)؛ القائمة الكاملة في رأس `cli.mjs`.

```sh
node deploy/backup/kit/cli.mjs backup            # يطبع backup_id وsha256 فقط
node deploy/backup/kit/cli.mjs verify <backup_id>
```

رموز الخروج: `0` نجاح، `1` فشل (شبكة، سلامة، مقارنة)، `2` رفض (إعداد ناقص أو غير آمن).

## الاختبارات

```sh
node --test deploy/backup/kit/test/
```

تحتاج `initdb`/`pg_ctl` (أو `PG_BINDIR`) و`age`. تنشئ عنقود PostgreSQL مؤقتًا وبيانات اصطناعية فقط
(`shop.customer` 2000 صف منها 285 `NULL` ونصوص عربية، `shop.orders` 10000 صف مع `bytea`، `schema_migrations`
برأس `0003_reviews`، وجدول فارغ)، ودورًا للقراءة فقط `pg_read_all_data` + `BYPASSRLS`، وخادم S3 مزيّفًا داخل
العملية يتحقق من توقيع SigV4 ويحقن أعطالًا. لا شبكة خارجية ولا أسرار.

| الاختبار | ما يثبته |
|---|---|
| SigV4 | التوقيع يطابق مثال AWS الموثّق (`f0e8bdb8…`) |
| PostgreSQL round trip | نسخ إلى local + S3 (ملف Neon)، استعادة من كل وجهة إلى قاعدة جديدة، تطابق الجرد والمخطط والهجرة، وفحوص مستقلة عبر `psql` (نص عربي، عدد `NULL`، `bytea`، مجموع المبالغ)؛ الملف المخزّن نص مشفّر `age`؛ لا `DELETE` أُرسل |
| Snapshot isolation | صف أُدخل بعد اللقطة غائب عن النسخة والاستعادة تثبت ذلك |
| Refusals | بلا مستلم، مستلم مشوّه، بلا وجهة، دور كاتب، رابط بدل معرّف |
| Read-only role | دور النسخ لا يستطيع الكتابة فعلًا |
| Fail closed | مفتاح خاطئ، نص مشفّر معدّل، هدف موجود |
| Create-only | الكتابة الثانية للمفتاح نفسه مرفوضة (local ذري، S3 best-effort) |
| S3 faults | throttling يُعاد ثم يفشل، انقطاع، quota، auth، قراءة تالفة |
| File snapshot | منتج بلا قاعدة (نمط Tools) عبر المحرك والمتحقق نفسيهما |
| Verify record | سجل التحقق create-only بجانب النسخة |
| CLI | backup ثم verify بالبيئة فقط، بلا رابط أو مضيف في المخرجات، ورفض بخروج 2 |

CI: الوظيفة `backup-kit` في `.github/workflows/ci.yml` على PostgreSQL 17 و18.

## ما لم يُختبر (صراحة)

- أي مصدر حقيقي، وأي وجهة Neon حقيقية (لا كتابة إلى Neon في هذه المرحلة).
- سلوك Neon الفعلي مع `If-None-Match`، وحدود المعدّل، وmultipart. المحوّل يرفع بطلب PUT واحد، وحد Neon لذلك
  5 GiB، وأقصى كائن 10 GiB مع multipart ([Neon Object Storage](https://neon.com/docs/storage/overview)) — multipart
  غير منفّذ، فنسخة مشفّرة أكبر من 5 GiB تفشل حاليًا.
- الحصص: Free = 5 GB تخزين و5 GB نقل عام شهريًا لكل مشروع؛ تحقق الاستعادة من Neon يستهلك النقل
  (`docs/backup/NEON_BACKUP_DESTINATION_PROPOSAL.md`، core#194).
- RPO: لا جدولة هنا. `backup_age_seconds_at_verify` ليس RPO.
- الاحتفاظ والحذف: غير منفّذ عمدًا.
