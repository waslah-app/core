# فرز CodeQL — تصحيح حكم #9 (المدقّق 1.3.1) — 2027-01-02

> يصحّح حكم الإنذار [#9](https://github.com/waslah-app/core/security/code-scanning/9) في
> `CODEQL_TRIAGE_2026-12-26.md` و`CODEQL_TRIAGE_2027-01-01.md`. المسألة: #224.

## الحكم

| الإنذار | القاعدة | الموقع | الحكم القديم | الحكم المصحَّح |
|---|---|---|---|---|
| [9](https://github.com/waslah-app/core/security/code-scanning/9) | `js/file-access-to-http` | `tools/doc-gate/integrity.mjs:561` (1.3.0) | إيجابي كاذب: «`api()` يأخذ مسارات `/repos/...` على `api.github.com` أو رابط `rel=next` الذي أعاده GitHub» | **صحيح، منخفض.** الافتراض «الرابط التالي من GitHub فهو على `api.github.com`» لم يُفحص في الشيفرة. `paged` يتبع أي رابط في `Link: rel="next"` و`api` يرسل إليه `Authorization: Bearer`. وعيب ثانٍ في الدالة نفسها: توقّف صامت بعد 20 صفحة. |

الخطورة منخفضة لأن الترويسة تأتي من GitHub عبر TLS. لكن الحكم المكتوب («إيجابي كاذب» بهذا التعليل) غير صحيح، فلا يصلح أساسًا للرفض. يبقى الإنذار مرفوضًا في الواجهة حتى يُدمج 1.3.1. بعدها يُحدَّث تعليق الرفض إلى «أُصلح في 1.3.1» مع رابط هذا الملف.

## المسبار (FACT، محلي، Node v20.20.2)

السكربت يستبدل `fetch` العام بمزيّف يسجّل كل طلب، ولا يغادر الجهاز أي طلب. السيناريو `foreign`: الصفحة الأولى تعيد `Link: <https://evil.example/x?page=2>; rel="next"`. السيناريو `long`: 25 صفحة على `api.github.com`.

```
$ node probe.mjs int-130.mjs   # origin/main 9dc0744a799622cca45a070c5799216bb73f66fc, sha256 f788cbdd2796a2612252353db4a134391de25e8dd3ed4fd553d9ac270239ca21
1.3.0 foreign: items=2 | calls=2 | https://evil.example/x?page=2 auth=Bearer SECRET
1.3.0 long: items=20 | calls=20 | all to api.github.com
$ node probe.mjs int-131.mjs   # sha256 773d4d13b753d61c9363b69784df6c739e7ab50c11d829e62c4ea915f580aa93
1.3.1 foreign: ERROR GitHub API URL outside https://api.github.com refused; the token is not sent: https://evil.example/x?page=2 | calls=1 | all to api.github.com
1.3.1 long: ERROR GitHub API list /x?page=1 has more than 20 pages; a partial read is refused (no verdict from part of the data) | calls=20 | all to api.github.com
```

فاحص 1.3.0 يرسل الرمز إلى `evil.example`، ويعيد 20 عنصرًا من 25 صفحة دون أي خطأ. فاحص 1.3.1 يرفض الحالتين بخطأ صريح، والطلب الأجنبي لا يُرسل أصلًا (`calls=1`).

## الاختبار يفشل قبل الإصلاح وينجح بعده (FACT)

ملف الاختبار الجديد شُغّل على شجرة `origin/main` (`9dc0744a799622cca45a070c5799216bb73f66fc`). التغيير الوحيد في `integrity.mjs` 1.3.0 كان إضافة `export` أمام `paged` كي يستطيع الاختبار استدعاءها:

```
not ok 45 - PROBE 1.3.1: Link rel=next to a foreign host → refused before the request, token never sent
  error: 'Missing expected rejection.'
not ok 46 - PROBE 1.3.1: a list longer than MAX_PAGES → explicit error, not a silent partial read
  error: 'Missing expected rejection.'
# pass 42
# fail 4
```

الاختباران الآخران الفاشلان هناك (26 و43) يرفضان ملف اختبار غير مثبّت البصمة، وهذا هو السلوك المتوقع خارج الترقية ذات الخطوتين. على 1.3.1 (هذا الفرع فوق الخطوة ١): `node --test tools/doc-gate/` ينجح في 88 من 88.

## سكربت المسبار

```js
// Probe for integrity.mjs paged(): (1) Link rel="next" to a foreign host, (2) >20 pages.
const file = process.argv[2];
const src = (await import("node:fs")).readFileSync(file, "utf8");
const exported = src.includes("export async function paged");
const mod = await import("data:text/javascript;base64," + Buffer.from(exported ? src : src.replace("async function paged", "export async function paged")).toString("base64"));
const calls = [];
globalThis.fetch = async (url, init) => {
  calls.push(`${url} auth=${init?.headers?.Authorization ?? "-"}`);
  const u = new URL(url);
  const page = Number(u.searchParams.get("page") || 1);
  let link = "";
  if (scenario === "foreign" && page === 1) link = `<https://evil.example/x?page=2>; rel="next"`;
  if (scenario === "long" && page < 25) link = `<https://api.github.com/x?page=${page + 1}>; rel="next"`;
  return { ok: true, status: 200, json: async () => [page], text: async () => "", headers: { get: (h) => (h === "link" ? link : null) } };
};
let scenario;
for (scenario of ["foreign", "long"]) {
  calls.length = 0;
  let r;
  try { r = await mod.paged("SECRET", "/x?page=1"); r = `items=${r.length}`; } catch (e) { r = `ERROR ${e.message}`; }
  console.log(`${mod.INTEGRITY_VERSION} ${scenario}: ${r} | calls=${calls.length} | ${calls.filter(c=>!c.startsWith("https://api.github.com")).join(", ") || "all to api.github.com"}`);
}
```

## حكمُ الإنذار الجديد بعدَ 1.3.1: core #21 · move-pro #79 · market #96 (2027-01-02)

**الإنذار:**
- [core #21](https://github.com/waslah-app/core/security/code-scanning/21)، و[move-pro #79](https://github.com/waslah-app/move-pro/security/code-scanning/79)، و[market #96](https://github.com/waslah-app/market/security/code-scanning/96).
- القاعدة `js/file-access-to-http`، والخطورةُ medium، والموضعُ `tools/doc-gate/integrity.mjs:586`، وهو وسيطُ `fetchImpl(target, …)` في `api()`.
- فُتحَت الثلاثةُ على `refs/pull/{227,146,189}/merge`.
- **إنذارٌ واحدٌ بثلاثةِ أسماء:** بايتاتُ `integrity.mjs` في الطلباتِ الثلاثة متطابقة، وهي `773d4d13b753d61c9363b69784df6c739e7ab50c11d829e62c4ea915f580aa93`.
- سُمِّي جديدًا لأنّ الإصلاحَ نقلَ السطر: #9 كانَ على 1.3.0 عند السطر 561.

**الحكم: التدفّقُ حقيقيّ، وغيرُ قابلٍ للاستغلال. يُغلَقُ بسبب «won't fix»، لا «false positive».**
هذا حكمُ المراجعِ المستقلِّ @skyosv10-art، معلَّقًا على core#227 وmove-pro#146 وmarket#189. ما يلي تحقّقتُه على البايتاتِ نفسِها.

1. **المصدرُ ملفّ (FACT):**
   - السطر 643: `event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"))`.
   - منه، في الأسطر 645 إلى 647: `headSha = wr?.head_sha`، و`prNumber = wr?.pull_requests?.[0]?.number`، و`baseRef = wr?.pull_requests?.[0]?.base?.ref`.
   - **لا يجوزُ نفيُ هذا التدفّق.** نفيُه هو خطأُ تقييمِ #9 الذي صحّحَه هذا الملفُّ أعلاه.
2. **المصرِف (FACT):** ‏`api()` في السطر 586. تصلُه مساراتُ الأسطرِ التالية:
   - 669: `/repos/${repo}/pulls/${prNumber}`.
   - 675: `pulls?state=open`.
   - 692: `/repos/${repo}`.
   - 733 و754 و762: ‏check-runs.
   - 855 و867 و873: ‏check-runs، وactions/runs، وstatuses، وفيها `headSha` ومعرّفاتٌ من GitHub.
   - **تدقيق:** ‏`baseRef` لا يصلُ إلى مسارِ API. يصلُ إلى `git fetch` في السطر 702 فقط. والحكمُ لا يتغيّر.
3. **لا حقلَ يتحكّمُ به مهاجمٌ يصلُ إلى المسار:**
   - `repo` من `GITHUB_REPOSITORY` أو من حدثِ GitHub.
   - `headSha` بصمةٌ يولّدُها GitHub.
   - `prNumber` ومعرّفاتُ check-run وcheck-suite أرقامٌ من GitHub.
   - `baseRef` فرعٌ في المستودعِ الأساسيّ أنشأه المشرفون.
   - وفي طابورِ الدمج، `head_branch` (`gh-readonly-queue/…`) ينشئُه GitHub، ويُفحَصُ بـ`MERGE_QUEUE_REF`.
4. **الوجهةُ مثبَّتة (FACT):**
   - `isGitHubApiUrl` في السطر 565 يشترطُ `origin === "https://api.github.com"` بلا اسمِ مستخدمٍ ولا كلمةِ مرور، قبلَ **كلِّ** طلب، من السطر 581 إلى 584.
   - المتبقّي قيمُ مسارٍ واستعلامٍ لا تصلُ إلّا إلى `api.github.com`.
   - اختبارُ `PROBE 1.3.1: Link rel=next to a foreign host` يثبتُ الرفضَ قبلَ الطلب: نداءٌ واحد، والرمزُ لا يُرسَل.

**الترتيب:** هذا الحكمُ يُكتَبُ أوّلًا، ثمّ تُغلَقُ الإنذاراتُ الثلاثةُ بسبب «won't fix»، بتعليقٍ يلخّصُه ويحيلُ إلى هذا القسم.
**إعادةُ الفتح:** إن تغيّرَ مصدرُ أيِّ حقلٍ في البند 3، أو أُزيلَ فحصُ الأصل، فالحكمُ يسقط.
