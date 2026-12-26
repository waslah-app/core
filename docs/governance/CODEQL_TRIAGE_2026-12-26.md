# فرز إنذارات CodeQL — `waslah-app/core` (2026-12-26)

**المصدر:** ملاحظة المراجع المستقلّ R3-S1 (فرز كل إنذار مفتوح بعد قراءة الشيفرة).
**اللقطة:** `GET /repos/waslah-app/core/code-scanning/alerts?state=open` مقروء 2026-12-26 — 13 إنذارًا مفتوحًا (8 عالٍ، 5 متوسط) على `main` عند `e5b93e683dc6fb5b771fb71290aa0934344c26e8`.
**الإعداد:** CodeQL بحزمة `security-extended` ووضع البناء `none` (انظر `docs/governance/CODE_SCANNING.md`).

## المنهج

- قُرئت الشيفرة عند كل موقع إنذار (الملف والسطر وسياقه ومصدر القيمة) قبل الحكم؛ لا حكم من اسم القاعدة وحده.
- **حقيقي**: الضعف قائم في شيفرة تُشحن أو تُشغَّل في CI/التشغيل، ولو منخفض الخطورة. يُصلح بـPR صغير مع اختبار، ويُغلق الإنذار آليًا بالتحليل التالي على `main`.
- **إيجابي كاذب**: المسار الذي افترضته القاعدة غير ممكن هنا (المدخل موثوق، أو الوجهة ثابتة، أو السلوك مقصود وفشله آمن).
- **شيفرة اختبار فقط**: الموقع في اختبار أو محاكٍ أو اختبار ذاتي لا يُشحن.
- لم يُرفض (dismiss) أي إنذار في هذا العمل؛ الإيجابي الكاذب يبقى مفتوحًا حتى يقرّر المالك. هذا الفرز لا يعني اكتمال المراجعة الأمنية.

## الملخّص

| الحكم | العدد |
| --- | --- |
| حقيقي | 3 |
| إيجابي كاذب | 8 |
| شيفرة اختبار فقط | 2 |
| **المجموع** | **13** |

| القاعدة | حقيقي | إيجابي كاذب | اختبار فقط |
| --- | --- | --- | --- |
| `js/file-access-to-http` | 0 | 2 | 0 |
| `js/file-system-race` | 1 | 0 | 0 |
| `js/http-to-file-access` | 0 | 2 | 0 |
| `js/incomplete-multi-character-sanitization` | 0 | 1 | 0 |
| `js/incomplete-sanitization` | 0 | 2 | 1 |
| `js/indirect-command-line-injection` | 1 | 0 | 0 |
| `js/polynomial-redos` | 0 | 0 | 1 |
| `js/regex-injection` | 1 | 0 | 0 |
| `js/regex/missing-regexp-anchor` | 0 | 1 | 0 |

## خطة الإصلاح

- `js/indirect-command-line-injection` (#13): `scripts/check-roadmap.mjs` إلى `execFileSync` بمصفوفة وسائط.
- `js/file-system-race` (#7): `file-snapshot.mjs` يفتح ثم `fstatSync(fd)`.
- `js/regex-injection` (#2): التحقّق من `--pr` عددًا صحيحًا في `doc-gate.mjs` — تغيير محرّك مشترك يتطلّب تحديث `ENGINE.sha256` في core وmarket وmove-pro معًا، فيُنسَّق بـPR مستقلّ.

## الإنذارات

| # | القاعدة | الموقع | الحكم | المبرّر |
| --- | --- | --- | --- | --- |
| [1](https://github.com/waslah-app/core/security/code-scanning/1) | `js/polynomial-redos` | `deploy/backup/kit/test/helpers.mjs:98` | شيفرة اختبار فقط | مساعد اختبار في `deploy/backup/kit/test/helpers.mjs` يحلّل توقيع SigV4 لطلبات المحاكي داخل الاختبار؛ المدخل يولّده الاختبار نفسه ولا يُشحن في وقت التشغيل. |
| [2](https://github.com/waslah-app/core/security/code-scanning/2) | `js/regex-injection` | `tools/doc-gate/doc-gate.mjs:234` | حقيقي | `new RegExp(...)` يُبنى من قيمة الوسيط `--pr` في سطر الأوامر دون تحقّق أنها عدد صحيح. الوسيط يمرّره سير العمل من `github.event.pull_request.number` (عدد دائمًا)، فالاستغلال يتطلّب تحكّمًا بسطر الأوامر؛ الأثر ReDoS/مطابقة خاطئة محليًا. منخفض الخطورة. الإصلاح: رفض أي `--pr` ليس `^[0-9]+$` قبل بناء التعبير (يغيّر المحرّك ⇒ تحديث `ENGINE.sha256` في كل المستودعات بالتزامن). |
| [3](https://github.com/waslah-app/core/security/code-scanning/3) | `js/incomplete-sanitization` | `scripts/check-contract-registry.mjs:167` | إيجابي كاذب | `check-contract-registry.mjs` يحوّل أسماء من السجلّ المملوك للمستودع (قيم حرفية في الملف) إلى تعبير للمطابقة؛ لا مدخل خارجي. الهروب الناقص قد يسبّب خطأ مطابقة (صحّة) لا ثغرة. |
| [4](https://github.com/waslah-app/core/security/code-scanning/4) | `js/incomplete-sanitization` | `scripts/check-contract-registry.mjs:168` | إيجابي كاذب | مثل #3 في السطر التالي: الاستبدال يُطبَّق على قيم السجلّ المملوك للمستودع، والنتيجة تُستعمل للمطابقة في فحص CI فقط. |
| [5](https://github.com/waslah-app/core/security/code-scanning/5) | `js/incomplete-sanitization` | `tests/http-header-declaration.test.ts:218` | شيفرة اختبار فقط | ملف اختبار `tests/http-header-declaration.test.ts`؛ الاستبدال على نصوص ثابتة داخل الاختبار. |
| [6](https://github.com/waslah-app/core/security/code-scanning/6) | `js/incomplete-multi-character-sanitization` | `tools/doc-gate/doc-gate.mjs:98` | إيجابي كاذب | `doc-gate.mjs` يزيل تعليقات HTML من جسم الـPR ليحلّل كتلة `doc-gate` فقط؛ الناتج لا يُعرض HTML ولا يُكتب في صفحة، بل يُطابَق بتعابير ثابتة. إزالة ناقصة تعني في أسوأ الأحوال رفض الكتلة (فشل آمن). |
| [7](https://github.com/waslah-app/core/security/code-scanning/7) | `js/file-system-race` | `deploy/backup/kit/adapters/file-snapshot.mjs:45` | حقيقي | `file-snapshot.mjs` يستدعي `statSync` ثم `openSync` على المسار نفسه؛ الملف قد يُستبدل بين الخطوتين (TOCTOU) فتُسجَّل بيانات `stat` لملف غير الذي قُرئ. المجلد مؤقّت خاص (`mkdtemp`) فالخطورة منخفضة. الإصلاح: فتح الملف أولًا ثم `fstatSync(fd)`. |
| [8](https://github.com/waslah-app/core/security/code-scanning/8) | `js/file-access-to-http` | `tools/doc-gate/doc-gate.mjs:351` | إيجابي كاذب | الطلب يذهب إلى أصل ثابت `https://api.github.com` فقط؛ رقم الـPR والمستودع يُقرآن من ملف الحدث `GITHUB_EVENT_PATH` الذي يكتبه المشغّل نفسه. لا بيانات ملف تُرسل إلى وجهة يتحكّم بها طرف خارجي. |
| [9](https://github.com/waslah-app/core/security/code-scanning/9) | `js/file-access-to-http` | `tools/doc-gate/integrity.mjs:561` | إيجابي كاذب | `api()` في `integrity.mjs` لا يطلب إلا `api.github.com` أو روابط `Link` للترقيم التي تعيدها GitHub نفسها؛ ما يُقرأ من الملفات (مسارات/SHA) يُستعمل معرّفًا في الطلب لا حمولةً إلى طرف ثالث. |
| [10](https://github.com/waslah-app/core/security/code-scanning/10) | `js/http-to-file-access` | `tools/doc-gate/doc-gate.mjs:402` | إيجابي كاذب | الكتابة إلى `GITHUB_STEP_SUMMARY` (ملف ملخّص الخطوة الذي يوفّره المشغّل) لنتيجة التحقّق النصيّة. هذا هو الغرض من الأداة؛ لا مسار يتحكّم به المهاجم ولا تنفيذ للمحتوى. |
| [11](https://github.com/waslah-app/core/security/code-scanning/11) | `js/http-to-file-access` | `tools/doc-gate/integrity.mjs:694` | إيجابي كاذب | كتابة تقرير التحقّق إلى `GITHUB_STEP_SUMMARY`؛ المحتوى نصّ ملخّص من استجابات GitHub API ولا يُنفَّذ، والمسار يحدّده المشغّل. |
| [12](https://github.com/waslah-app/core/security/code-scanning/12) | `js/regex/missing-regexp-anchor` | `scripts/integration-matrix.mjs:36` | إيجابي كاذب | `integration-matrix.mjs` يصنّف مسارات وثائق المستودع لمصفوفة توثيق؛ التعبير غير المرسّى لا يحمي حدًّا أمنيًا (لا تحقّق أصل/عنوان)، والخطأ يؤثّر في التصنيف فقط. |
| [13](https://github.com/waslah-app/core/security/code-scanning/13) | `js/indirect-command-line-injection` | `scripts/check-roadmap.mjs:26` | حقيقي | `check-roadmap.mjs` يمرّر `BASE_SHA`/`HEAD_SHA`/`DEFAULT_BRANCH` من البيئة ووسائط سطر الأوامر داخل نصّ أمر لـ`execSync` (يُفسَّر بالصدفة). في CI القيم SHA، لكن تشغيلًا محليًا أو قيمة فرع مصنوعة قد تحقن أوامر. منخفض. الإصلاح: `execFileSync('git', [...])` بمصفوفة وسائط. |
