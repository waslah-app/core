# تغطية النسخ الاحتياطي لكل منتج — 2026-12-24

> القاعدة (ADR 0040 §8): **كل منتج يُثبت على حدة.** نجاح Market لا يُحتسب دليلًا لـCore أو Move Pro أو Trust أو
> Tools. «اختبار العُدّة ناجح» لا يعني «المنتج مغطّى»: التغطية تتطلب مصدرًا حقيقيًا، نسخة مشفّرة في وجهة معتمدة،
> وتحقق استعادة ناجحًا من تلك الوجهة.

## المصفوفة

> **نسبة الأدلة (مراجعة core#194 D-3):** كل دليل في عمود «v2: نسخة اصطناعية + استعادة» مصدره PR #193 (APPROVED على الرأس 15aadcda، غير مدمج؛ الأدلة الاصطناعية PARTIALLY VERIFIED)،
> لا الفرع الرئيسي. الموافقة (APPROVED، قرار المراجع على الرأس `15aadcda`) لا تعني الدمج: #193 ما زال UNMERGED، ولا يُحتسب أي دليل منه
> على main قبل دمجه. وحتى بعد الدمج يبقى دليلًا على العُدّة ببيانات اصطناعية (PARTIALLY VERIFIED)، لا على تغطية المنتج
> ولا على تشغيل إنتاجي أو وجهة تخزين حقيقية. أي رأس جديد لـ#193 يحتاج مراجعة جديدة.

| المنتج | المحرّك والمصدر | النسخ الحالي | v2: المحوّل | v2: نسخة اصطناعية + استعادة | v2: مصدر حقيقي | v2: وجهة Neon | العائق |
|---|---|---|---|---|---|---|---|
| core | PostgreSQL (مضيف محلي مقرّر، D-1) | `deploy/backup/*.sh` (age، v1)، مُثبَت في CI `backup-dr` على بيانات CI فقط | `postgres` | **PARTIALLY VERIFIED** محليًا وفي CI على رأس الفرع فقط — PR #193 (APPROVED على الرأس 15aadcda، غير مدمج؛ الأدلة الاصطناعية PARTIALLY VERIFIED) | NOT VERIFIED — لا قاعدة إنتاج مُشغَّلة مُثبتة | NOT VERIFIED | BLOCKED_INFRASTRUCTURE: لا مضيف إنتاج |
| market | PostgreSQL على مشروع إنتاج Market (محجوز؛ المعرّف في مستودع market) | `db-backup.yml` كل 3 ساعات (فعليًا نحو 3/يوم)، GPG، GitHub Artifacts 30/90 يومًا | `postgres` | PARTIALLY VERIFIED (المحوّل نفسه، بيانات اصطناعية) — PR #193 (APPROVED على الرأس 15aadcda، غير مدمج؛ الأدلة الاصطناعية PARTIALLY VERIFIED) | **BLOCKED_OWNER_DECISION**: الاتصال بالمشروع المحجوز ممنوع في التسليم | NOT VERIFIED | قرار مالك: هل يُسمح لدور `wasla_backup_reader` بالقراءة إلى وجهة v2 |
| move-pro | PostgreSQL على مشروع Move Pro (محجوز؛ المعرّف في مستودع move-pro) + Supabase Storage للمرفقات | job يومي في العامل: dump **غير مشفّر** إلى Google Drive/محلي، **حذف تلقائي** بعد 14 | `postgres` (القاعدة)؛ المرفقات تحتاج محوّل كائنات — غير مصمَّم بعد | PARTIALLY VERIFIED للقاعدة فقط (اصطناعي) — PR #193 (APPROVED على الرأس 15aadcda، غير مدمج؛ الأدلة الاصطناعية PARTIALLY VERIFIED) | BLOCKED_OWNER_DECISION (المشروع محجوز) | NOT VERIFIED | فجوتان في المصدر: لا تشفير، حذف تلقائي؛ ملفات المستخدمين خارج أي نسخة موثّقة |
| trust | PostgreSQL 17 (compose) | **لا يوجد** | `postgres` | PARTIALLY VERIFIED للمحوّل (اصطناعي) — PR #193 (APPROVED على الرأس 15aadcda، غير مدمج؛ الأدلة الاصطناعية PARTIALLY VERIFIED) | NOT VERIFIED — بيئة الإنتاج غير معروفة | NOT VERIFIED | BLOCKED_INFRASTRUCTURE: لا مصدر إنتاج معروف |
| tools | لا قاعدة: لقطة JSON (`src/store.ts`، كتابة ذرية) + سجل تدقيق | **لا يوجد** | `file-snapshot` (`snapshot_consistent: false`) | PARTIALLY VERIFIED (ملفات اصطناعية) — PR #193 (APPROVED على الرأس 15aadcda، غير مدمج؛ الأدلة الاصطناعية PARTIALLY VERIFIED) | NOT VERIFIED | NOT VERIFIED | ملف اللقطة يُكتب ذريًا (temp + fsync + rename، `src/store.ts`) فقراءته كاملة متّسقة، لكن اللقطة وسجل التدقيق معًا ليسا من لحظة واحدة؛ لذلك `snapshot_consistent: false` |

## ما يعنيه «مغطّى» لكل منتج

1. مصدر حقيقي بدور للقراءة فقط (أو لقطة ملفات متّسقة لـTools).
2. نسخة v2 مشفّرة بـage إلى وجهة معتمدة (Neon B3 أو غيرها)، manifest صالح.
3. تحقق استعادة من **تلك الوجهة** إلى قاعدة/مجلد جديد، `result: match`، وسجل تحقق محفوظ.
4. جدولة بـRPO معلَن ومقاس على تشغيلات متعددة.
5. وجهة ثانية مستقلة قبل تسمية أي شيء DR.

لا يوجد منتج يستوفي (1)–(3) اليوم.
