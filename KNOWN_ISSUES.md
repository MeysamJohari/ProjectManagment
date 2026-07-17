# KNOWN_ISSUES.md — ثبت ایرادات، علت ریشه‌ای و درس‌آموخته‌ها

> **هدف این فایل:** داکیومنت‌کردن ایراداتی که در طول توسعه رفع می‌شوند — نه‌تنها راه‌حل، بلکه **علت ریشه‌ای (root cause)** و **چگونه جلوگیری از تکرار** آن. این فایل یک «حافظه‌ی جمعی» برای کاهش درصد خطا در توسعه‌های بعدی است.
>
> **قانون:** هر باگی که پیدا و رفع شد، **باید** اینجا ثبت شود. هر agent‌ای که تغییری در پروژه می‌دهد، **باید** این فایل، [`AGENTS.md`](./AGENTS.md)، [`AGENT.md`](./AGENT.md)، و فایل مرتبط در `knowledge/` را در صورت نیاز به‌روز کند.

---

## ۰. چگونه در این فایل بنویسیم

برای هر مورد از قالب زیر استفاده کن. ترتیب ثبت را **از جدید به قدیم** نگه دار (جدیدترین بالای بخش ۱).

```markdown
### #<شماره> — <عنوان کوتاه> [FIXED | OPEN | WONTFIX]
**تاریخ:** YYYY-MM-DD
**ناحیه:** `<مسیر فایل/فایل‌ها>`
**شدت:** Critical | High | Medium | Low
**علتام (Symptom):** از دید کاربر چه چیزی خراب بود؟

**علت ریشه‌ای (Root cause):** چرا این اتفاق افتاد؟ کدام فرض/منطق اشتباه بود؟
نام فایل + شماره خط اگر قابل‌اشاره است.

**راه‌حل (Fix):** چه تغییری داده شد تا درست شود؟

**درس‌آموخته (Lesson):** چه الگویی را باید در آینده رعایت کنیم تا تکرار نشود؟
(مثلاً «همیشه به عناصر flex که نباید فشرده شوند `shrink-0` بده»).
```

> نکات:
> - اگر علت ریشه‌ای مطمئن نیستی، صریح بنویس «هنوز تحقیق نشده» — حدس نزن.
> - «درس‌آموخته» مهم‌ترین قسمت است؛ آن را کلی ننویس، به‌صورت **قانون قابل‌اجرا** فرمول‌بندی کن.
> - شماره‌ها فقط اعداد صحیح افزایشی هستند (`#1`, `2#`, …).

---

## ۱. موارد رفع‌شده (Fixed)

### #32 — کهنگی کش درخت وقتی bumpTree وسط fetch در useTree رخ دهد [FIXED]
**تاریخ:** 2026-07-12
**ناحیه:** `client/src/hooks/useTree.js`
**شدت:** Medium
**علامت (Symptom):** بعد از mutation سریع پشت‌سرهم (مثلاً ساخت تسک در حالی که `/tree` هنوز در پرواز است)، سایدبار گاهی نسخهٔ قدیمی درخت را نگه می‌داشت تا `bumpTree` بعدی.

**علت ریشه‌ای (Root cause):** `treeFetchPromise` ماژول‌سطح همهٔ فراخوانی‌های هم‌زمان را dedupe می‌کند. اگر `bumpTree` نسخه را بالا ببرد ولی `refresh()` به‌خاطر promise در حال اجرا همان fetch قدیمی را برگرداند، نتیجهٔ resolve مربوط به قبل از mutation است و بدون refetch می‌ماند.

**راه‌حل (Fix):** در شروع fetch، `treeVersion` ذخیره می‌شود؛ در `finally` اگر نسخهٔ فعلی فرق کرده باشد، بعد از خالی‌کردن promise دوباره `refresh()` صداده می‌شود. dedupe برای mount هم‌زمان حفظ می‌شود.

**درس‌آموخته (Lesson):** هر dedupe مبتنی بر promise مشترک باید نسخه/توکن invalidation را با شروع درخواست مقایسه کند؛ وگرنه bump وسط پرواز نتیجه را کهنه می‌گذارد.

---

### #31 — extractLogSection تا انتهای فایل می‌گرفت و heading بعد از Log را قورت می‌داد [FIXED]
**تاریخ:** 2026-07-12
**ناحیه:** `server/lib/files.js` (`mergeBodyPreservingLog` / `extractLogSection`)
**شدت:** Medium
**علامت (Symptom):** اگر بعد از `## Log` یک heading دیگر (`## Other`) در body بود، با ذخیرهٔ معمولی که Log را از کلاینت نمی‌فرستد، آن بخش به‌اشتباه داخل «بخش Log محفوظ» می‌ماند یا مرز Log نادرست می‌شد.

**علت ریشه‌ای (Root cause):** `extractLogSection` با `/^##\s+Log\b[\s\S]*/m` تا EOF می‌گرفت؛ برخلاف `findLogSectionRange` در `shared/log.js` که تا heading بعدی `##` قطع می‌کند.

**راه‌حل (Fix):** `extractLogSection` از `findLogSectionRange` استفاده می‌کند. تست در `server/__tests__/files.test.js`.

**درس‌آموخته (Lesson):** هر استخراج بخش Markdown باید از همان helper مشترک (`findLogSectionRange`) استفاده کند — regex جدا برای مرز `## Log` ننویس.

---

### #30 — عنوان فولدر/تسک در درخت پروژه با truncate نامرئی می‌شود [FIXED]
**تاریخ:** 2026-07-12
**ناحیه:** `client/src/components/Sidebar/TreeNode.jsx`
**شدت:** Low
**علتام (Symptom):** در سایدبار باریک یا با باز شدن فولدرهای تو‌در‌تو، عنوان پروژه/تسک با `truncate` جمع می‌شود و کاربر نام کامل را نمی‌بیند.

**علت ریشه‌ای (Root cause):** اسپن عنوان فقط `className="truncate"` داشت و هیچ `title`/tooltip برای نام کامل نداشت. برای badge وضعیت قبلاً `title` گذاشته شده بود، ولی برای خود عنوان نود نه.

**راه‌حل (Fix):** `label = nodeLabel(node)` و روی دکمهٔ عنوان ردیف (وقتی در حالت rename نیست) `title={label}` تا hover نام کامل را نشان دهد.

**درس‌آموخته (Lesson):** هر متن UI با `truncate` باید `title` (یا tooltip معادل) با متن کامل داشته باشد — مخصوصاً در درخت با indent وابسته به عمق.

### #29 — کارت تاریخچه `work:` به‌صورت متن خام بدون تیتر/ویرایش [FIXED]
**تاریخ:** 2026-07-10
**ناحیه:** `shared/log.js`, `client/src/components/Detail/LogTimeline.jsx`
**شدت:** Medium

**علامت (Symptom):** بعضی ورودی‌های «ثبت کار» در تایم‌لاین مثل `work: "عنوان" | "توضیح...` خام دیده می‌شدند (بدون تیتر جدا، بدون توضیح، بدون آیکون مداد)، در حالی که بقیهٔ کارت‌های `work:` درست بودند.

**علت ریشه‌ای (Root cause):** فیلد توضیحات `Textarea` چندخطی است؛ `workEntryLine` قبلاً `\n` را داخل payload می‌گذاشت. بخش Log با `split('\n')` خوانده می‌شد → خط اول بدون `"` پایانی می‌ماند → regex `work:` شکست می‌خورد → `kind: 'unknown'` و UI فقط `ev.text` خام را نشان می‌داد؛ `canEditEvent` هم برای unknown false بود.

**راه‌حل (Fix):** (۱) `sanitizeLogField` در سازنده‌ها — newline/فاصله‌ها را به یک فاصله تبدیل می‌کند. (۲) `splitLogLines` خطوط ادامه‌دار (بدون timestamp ISO) را به ورودی قبلی می‌چسباند. (۳) fallback پارس برای توضیح با `"` بسته‌نشده. (۴) `LogTimeline` / `replaceLogLineAt` از همان `splitLogLines` استفاده می‌کنند تا ایندکس ویرایش با پارس یکی بماند.

**درس‌آموخته (Lesson):** **هر فیلدی که از Textarea وارد خط تک‌سطری لاگ می‌شود باید قبل از نوشتن newline را خنثی کند**؛ و پارسر باید خطوط شکستهٔ قدیمی را با `splitLogLines` دوباره منطقی کند — فقط `split('\n')` روی بخش Log کافی نیست.

### #28 — پس‌زمینه سفید لیست native Select در dark mode [FIXED]
**تاریخ:** 2026-07-10
**ناحیه:** `client/src/styles/neu-components.css`
**شدت:** Medium

**علامت (Symptom):** در تم dark، خود فیلد وضعیت/اولویت درست بود ولی وقتی dropdown باز می‌شد لیست گزینه‌ها پس‌زمینه سفید داشت.

**علت ریشه‌ای (Root cause):** `<select>` داخل `.neu-concave` با `background: transparent` است (#23). پاپ‌آپ native گزینه‌ها جدا از face کنترل است و بدون `color-scheme` / استایل `option` اغلب با تم روشن سیستم کشیده می‌شود.

**راه‌حل (Fix):** در dark، `color-scheme: dark` روی select + `option { background: var(--bg); color: var(--text-dark) }`. روی خود `<select>` پس‌زمینهٔ opaque نگذاشتیم تا چاه neu-concave نشکند (#23/#24).

**درس‌آموخته (Lesson):** برای native select در dark: پاپ‌آپ را با `color-scheme` + `option` درست کن؛ هرگز `background` opaque روی select داخل `.neu-concave` نگذار.

### #27 — تغییر وضعیت در تاریخچه برعکس دیده می‌شد (RTL) [FIXED]
**تاریخ:** 2026-07-10
**ناحیه:** `LogTimeline.jsx`, `LogEventModal.jsx`
**شدت:** Medium

**علامت (Symptom):** کاربر وضعیت را از متوقف → فعال عوض می‌کرد، ولی کارت تاریخچه طوری دیده می‌شد که انگار از فعال به متوقف رفته.

**علت ریشه‌ای (Root cause):** داده و پارس درست بود (`status: paused → active`). ردیف chipها در flex والدِ RTL از راست چیده می‌شد؛ از/به جایشان عوض به‌نظر می‌رسید (مقصد سمت چپ، مبدأ سمت راست).

**راه‌حل (Fix):** ردیف chip در جهت RTL صفحه بماند (بدون `dir="ltr"`): مبدأ راست، مقصد چپ، `arrowLeft` به مقصد اشاره می‌کند؛ نقطهٔ timeline با `statusBadge(ev.to)` همرنگ مقصد. لاگ روی دیسک دست نخورده.

**درس‌آموخته (Lesson):** برای from/to در UI فارسی، `dir="ltr"` + `arrowLeft` فلش را به مبدأ می‌چسباند و با رنگ مقصد تناقض می‌سازد. یا RTL طبیعی + فلش به مقصد، یا LTR + `arrowRight` — مخلوط نکن.

### #26 — کارت تاریخچه: سرریز لینک + پارس حریص عنوان work [FIXED]
**تاریخ:** 2026-07-10
**ناحیه:** `shared/log.js`, `client/src/components/Detail/LogTimeline.jsx`, `LogEventModal.jsx`
**شدت:** Medium

**علام (Symptom):** URL و متن از کارت timeline بیرون می‌زدند؛ گاهی عنوان/توضیح با `link:"..."` قاطی می‌شد. متا تاریخ مطلق بود نه نسبی.

**علت ریشه‌ای (Root cause):** (۱) گروه عنوان در regex `work:` هنوز greedy بود (`"(.*)"`) و با وجود non-greedy بودن توضیحات (#11)، وقتی چند فیلد نقل‌قولی بود عنوان می‌توانست `" | "desc` را ببلعد. (۲) کارت URL خام را نشان می‌داد و `overflow`/`min-w-0`/`break-words` نداشت.

**راه‌حل (Fix):** عنوان work هم non-greedy (`"(.*?)"`). کارت: فقط تیتر + متن clamp + متا `relativePastFa`؛ لینک فقط آیکون. کلیک → مودال جزئیات با لینک کامل و دکمه ویرایش. `overflow: hidden` روی `.timeline-card`.

**درس‌آموخته (Lesson):** همه گروه‌های `"..."` پشت‌سرهم در یک خط لاگ باید non-greedy باشند. در کارت باریک timeline هرگز URL کامل نشان نده — آیکون + جزئیات در مودال.

### #25 — سایه کارت‌های BoardView در ستون‌ها بریده می‌شد [FIXED]
**تاریخ:** 2026-07-10
**ناحیه:** `client/src/components/Board/BoardView.jsx`
**شدت:** Low
**علامت (Symptom):** سایهٔ `neu-convex` کارت‌های تسک در ستون‌های کانبان ناقص یا چسبیده به لبهٔ لیست اسکرول دیده می‌شد.

**علت ریشه‌ای (Root cause):** کانتینر `overflow-y-auto` داخل هر ستون بدون padding بود؛ `box-shadow` کارت‌ها بیرون از جعبهٔ اسکرول clipping می‌شد — همان الگوی #14 / LogTimeline.

**راه‌حل (Fix):** `p-3` روی لیست اسکرول ستون (کافی برای سایهٔ نرم کارت‌های تو در تو؛ هدر ستون و DnD دست‌نخورده). قبلاً `p-1.5` بود؛ برای نمایش بهتر سایه به `p-3` (12px) افزایش یافت.

**درس‌آموخته (Lesson):** هر `overflow-y-auto` که فرزند `neu-convex` دارد باید padding داخلی داشته باشد؛ برای کارت‌های تو در تو ~4–12px (`p-1` / `p-3`) کافی است؛ برای اسکرولر اصلی محتوا ~24px (#14).

### #24 — بازگشت فلش دوبل Select بعد از revert #23 [FIXED]
**تاریخ:** 2026-07-10
**ناحیه:** `client/src/styles/neu-components.css`
**شدت:** Low
**علامت (Symptom):** فیلدهای وضعیت/اولویت در `FrontmatterEditor` دوباره دو فلش رو‌به‌پایین نشان می‌دادند (native + سفارشی).

**علت ریشه‌ای (Root cause):** revert مربوط به #23 کل استایل opaque/`appearance` را با هم برداشت؛ `appearance: none` (رفع #15) همراه با `background: var(--bg)` حذف شد، در حالی که آیکون سفارشی `chevronDown` در `Select` باقی ماند — فلش native مرورگر دوباره ظاهر شد.

**راه‌حل (Fix):** فقط `appearance: none` + `-webkit-appearance` / `-moz-appearance` + `background-image: none` روی `.field .neu-concave select` و `.neu-concave > select` بازگردانده شد؛ `background: transparent` روی کنترل‌ها حفظ شد (بدون opaque fill).

**درس‌آموخته (Lesson):** هنگام revert یک آزمایش استایل، ویژگی‌های مستقل را جدا نگه دار — `appearance: none` برای فلش سفارشی لازم است و نباید با حذف `background: var(--bg)` پاک شود. قانون skill: custom chevron ⇒ همیشه `appearance: none`؛ داخل `.neu-concave` هرگز opaque bg روی فرزند.

### #23 — کنتراست پایین Select / JalaliDatePicker در dark mode [REVERTED]
**تاریخ:** 2026-07-10
**ناحیه:** `client/src/styles/neu-components.css`, `client/src/components/ui/JalaliDatePicker.jsx`
**شدت:** High
**علامت (Symptom):** در تم dark، dropdown وضعیت/اولویت و ورودی تاریخ شمسی پس‌زمینه سفید/روشن داشتند در حالی که متن رنگ dark-mode (روشن) بود — خوانایی بسیار ضعیف.

**علت ریشه‌ای (Root cause):** کنترل‌های داخل `.neu-concave` با `background: transparent` استایل شده بودند تا سطح والد دیده شود. مرورگر (به‌ویژه `<select>` روی Windows) گاهی face کنترل را با پس‌زمینهٔ opaque روشن سیستم می‌کشد؛ در عین حال `color: var(--text-dark)` در dark روشن است. نتیجه: متن روشن روی سفید.

**راه‌حل ناموفق (Attempted fix — reverted):** `background-color: var(--bg)` روی input/textarea/select + `appearance: none` + overrideهای datepicker. این پس‌زمینهٔ opaque فرزند، سطح و سایهٔ inset والد `.neu-concave` را می‌پوشاند — فیلدها تخت و بدون چاه نئومورفیک دیده می‌شدند (متن روی پس‌زمینهٔ صفحه شناور).

**وضعیت فعلی:** استایل فرم به حالت قبل از #23 برگشت (`background: transparent` روی کنترل‌ها؛ بدون override opaque روی select/datepicker). ظاهر چاه‌های `neu-concave` دوباره درست است. کنتراست پاپ‌آپ native select در dark با #28 (`color-scheme` + `option`) رفع شد — بدون opaque روی خود select.

**درس‌آموخته (Lesson):** داخل `.neu-concave` کنترل‌ها باید `background: transparent` بمانند تا inset shadow والد دیده شود. برای کنتراست dark روی native `<select>` راه‌حل جداگانه لازم است (مثلاً wrapper/custom select)، نه `background-color: var(--bg)` روی خود کنترل. هنگام revert، `appearance: none` را اگر chevron سفارشی دارید نگه دارید.

### #22 — TaskCard تاریخ ایجاد مطلق شمسی؛ ابهام با «امروز» [FIXED]
**تاریخ:** 2026-07-10
**ناحیه:** `client/src/components/Projects/ProjectsView.jsx`, `client/src/lib/format.js`, `server/lib/files.js`, `server/lib/tree.js`
**شدت:** Medium
**علامت (Symptom):** روی TaskCard خط `ایجاد: ۱۹ تیر ۱۴۰۵` (تاریخ مطلق) دیده می‌شد؛ کاربر انتظار زمان نسبی داشت و نگران بود که تاریخ از فیلد اشتباه (mtime / `updated_at`) خوانده شود.

**علت ریشه‌ای (Root cause):** منبع داده درست بود — `collectTasks` → `meta.created_at` از frontmatter (canonical). باگ فیلد اشتباه نبود. مشکل UX: نمایش مطلق شمسی بدون relative label؛ همچنین `.num` روی همان خط (ریسک bidi مثل #18). دفاعی: `writeItem` می‌توانست در تئوری `created_at` را با patch ناقص بازنویسی کند.

**راه‌حل (Fix):** `relativePastFa` («امروز» / «دیروز» / «N روز پیش» / مطلق بعد از ۳۰ روز)؛ TaskCard/TaskRow با پیشوند `ایجاد:` و tooltip مطلق؛ حذف `.num`؛ `writeItem` مقدار موجود `created_at` را immutable نگه می‌دارد؛ `pickDisplayMeta` مقادیر `Date` را به ISO string تبدیل می‌کند.

**درس‌آموخته (Lesson):** تاریخ ایجاد UI فقط از frontmatter `created_at`؛ هرگز mtime/`updated_at`/`due_date`. رشته‌های نسبی فارسی را داخل `.num` نگذار. `created_at` پس از اولین set تغییر نکند.

### #21 — کارت خالی «زمان تمرکز روزانه» با وجود داده تمرکز [FIXED]
**تاریخ:** 2026-07-10
**ناحیه:** `client/src/components/Insights/InsightsView.jsx`, `shared/duration.js`, `server/lib/stats.js`, `server/lib/files.js`, `server/routes/current.js`
**شدت:** High
**علامت (Symptom):** کارت «زمان تمرکز روزانه» فقط محور/track خالی نشان می‌داد؛ با وجود کار تمرکز دیروز، نوارها و لیست پرکارترین تسک‌ها خالی یا گمراه‌کننده به‌نظر می‌رسیدند.

**علت ریشه‌ای (Root cause):** دو باگ هم‌زمان:
1. **CSS:** `DailyBars` با `items-end` روی ردیف flex، ارتفاع فرزندان را به محتوا (~`minHeight: 8`) جمع می‌کرد؛ `height: %` پرکننده نسبت به همان ۸px بود → نوارها عملاً نامرئی.
2. **ترتیب لاگ:** `appendToLog` خطوط را بلافاصله بعد از `## Log` prepend می‌کرد (newest-first). `computeSessions` بدون sort، `stopped` را قبل از `started` می‌دید، stop را نادیده می‌گرفت و جلسه را تا `now` باز می‌گذاشت؛ به‌علاوه `skip_log` اصلاً `focus: stopped` نمی‌نوشت و جلسات یتیم تا ابد در آمار می‌دویدند.

**راه‌حل (Fix):** نوارها با `items-stretch` + fill مطلق از پایین؛ `computeSessions` رویدادها را بر اساس timestamp مرتب می‌کند؛ آمار فقط برای `is_current` جلسهٔ باز می‌شمارد؛ `appendToLog` به انتهای بخش Log می‌نویسد؛ `skip_log` یک `focus: stopped | ""` برای بستن مدت می‌نویسد.

**درس‌آموخته (Lesson):** برای bar chart داخل flex، از `items-end` + `height:%` روی فرزند بدون ارتفاع مشخص استفاده نکن — track را stretch کن و fill را `absolute bottom` بگذار. موتور مدت باید به ترتیب زمانی timestamp وابسته باشد نه ترتیب فایل؛ و هر مسیر clear-focus باید جلسه را برای duration ببندد حتی اگر «بدون ثبت کار» باشد.

### #20 — بج «آخرین» روی قدیمی‌ترین رویداد تاریخچه [FIXED]
**تاریخ:** 2026-07-10
**ناحیه:** `client/src/components/Detail/LogTimeline.jsx`
**شدت:** Medium
**علامت (Symptom):** بج «آخرین» روی آیتم پایین timeline (قدیمی‌ترین) بود، نه روی رویداد تازه‌ترین در بالای لیست.

**علت ریشه‌ای (Root cause):** لاگ روی دیسک oldest→newest است. `ordered` بدون `reverse` همان ترتیب را نشان می‌داد و `isLatest={i === ordered.length - 1}` آخرین ایندکس آرایهٔ فایل را «آخرین» می‌گرفت — در حالی که UX باید newest-first باشد و بج روی کارت بالای لیست بنشیند.

**راه‌حل (Fix):** `ordered = [...events].reverse()`؛ `isLatest={i === 0}`. ایندکس فایل (`ev.index`) برای `replaceLogLineAt` دست‌نخورده ماند.

**درس‌آموخته (Lesson):** «آخرین در آرایهٔ فایل» ≠ «تازه‌ترین در UI». اگر نمایش reverse می‌شود، بج باید به ایندکس بصری (`0`) وصل شود؛ ایندکس ویرایش را جدا نگه دار.

### #19 — شلوغی captionهای کمکی زیر فیلدهای FrontmatterEditor [FIXED]
**تاریخ:** 2026-07-10
**ناحیه:** `client/src/components/Detail/FrontmatterEditor.jsx`
**شدت:** Low
**علتام (Symptom):** زیر مهلت، دو خط کمکی (شمسی + «میلادی ذخیره‌شده: …») و زیر برآورد، echo مقدار به‌صورت «X دقیقه» UI را شلوغ می‌کرد.

**علت ریشه‌ای (Root cause):** Field `hint` و spanهای کمکی مقدار ورودی را دوباره برچسب‌گذاری می‌کردند در حالی که label و خود کنترل کافی بودند.

**راه‌حل (Fix):** حذف caption شمسی و echo دقیقه؛ زیر مهلت فقط تاریخ میلادی خام (`YYYY-MM-DD`) بدون پیشوند باقی ماند.

**درس‌آموخته (Lesson):** زیر فیلدهای Frontmatter، از captionهایی که فقط مقدار ورودی را تکرار یا برچسب اضافه می‌زنند پرهیز کن؛ اگر مقدار ذخیره‌شده مفید است، همان مقدار خام را بدون پیشوند نشان بده.

### #18 — ترتیب نادرست تاریخ شمسی در EventCard (روز در انتها) [FIXED]
**تاریخ:** 2026-07-10
**ناحیه:** `client/src/components/Detail/LogTimeline.jsx`, `client/src/components/Detail/LogEventModal.jsx`
**شدت:** Medium
**علامت (Symptom):** در کارت رویداد تاریخچه، تاریخ مثل `۱۷ تیر ۱۴۰۵، ۱۸:۳۳` با روز (`۱۷`) در انتهای چپ (به‌جای شروع راست در RTL) دیده می‌شد.

**علت ریشه‌ای (Root cause):** خروجی `formatDateTime` (رشتهٔ ترکیبی فارسی+عدد+ویرگول+ساعت) داخل عنصر با کلاس `.num` رندر می‌شد. `.num` در `index.css` مقدار `direction: ltr` + `unicode-bidi: isolate` دارد؛ در جهت LTR اولین توکن (روز) سمت چپ می‌نشیند و ترتیب بصری RTL به‌هم می‌ریزد — همان الگوی #16/#17.

**راه‌حل (Fix):** کلاس `.num` از خطوط تاریخ `formatDateTime` در `EventCard` و `LogEventModal` حذف شد تا متن در جهت RTL والد بماند.

**درس‌آموخته (Lesson):** `.num` فقط برای توکن عددی خالص (شمارنده، ساعت `۱۴:۳۰`، لینک LTR). برای تاریخ شمسی با نام ماه (`formatDateTime` / `formatJalali`) از استایل RTL عادی استفاده کن.

### #17 — KPI «روزهای پیاپی» با ترتیب نادرست RTL [FIXED]
**تاریخ:** 2026-07-09
**ناحیه:** `client/src/components/Insights/InsightsView.jsx`
**شدت:** Low
**علامت (Symptom):** در کارت KPI روزهای پیاپی، عبارت «۲ روز» به‌صورت جابه‌جا (عدد در انتها) دیده می‌شد.

**علت ریشه‌ای (Root cause):** کامپوننت `Kpi` همیشه کلاس `.num` (LTR) روی مقدار می‌گذاشت؛ این برای مقدار ترکیبی فارسی+عدد باعث reorder می‌شد.

**راه‌حل (Fix):** افزودن پراپ `numeric` به `Kpi` (پیش‌فرض `true`) و غیرفعال‌کردن آن برای KPI روزهای پیاپی (`numeric={false}`).

**درس‌آموخته (Lesson):** برای componentهای reusable که هم مقدار عددی خالص و هم متن ترکیبی می‌پذیرند، رفتار جهت/فونت عدد باید configurable باشد، نه hardcoded.

### #16 — به‌هم‌ریختگی ترتیب «۴ دقیقه» در UI بینش [FIXED]
**تاریخ:** 2026-07-09
**ناحیه:** `client/src/components/Insights/InsightsView.jsx`
**شدت:** Low
**علامت (Symptom):** در برخی کارت‌های Insights، عبارت زمانی فارسی مثل «۴ دقیقه» جابه‌جا/به‌هم‌ریخته نمایش داده می‌شد.

**علت ریشه‌ای (Root cause):** خروجی فارسی `formatDurationFa` داخل `span` با کلاس `.num` رندر می‌شد. `.num` جهت LTR/ایزوله دارد و برای متن ترکیبی فارسی+عدد باعث reorder bidi می‌شود.

**راه‌حل (Fix):** کلاس `.num` از spanهای مربوط به duration در بخش «توزیع» و «پرکارترین تسک‌ها» حذف شد.

**درس‌آموخته (Lesson):** `.num` را فقط برای مقادیر عددی خالص (تاریخ/شماره/ساعت) استفاده کن؛ برای رشته‌های فارسی ترکیبی مثل «۴ دقیقه» از استایل RTL عادی استفاده شود.

### #15 — نمایش دو فلش در فیلدهای Select [FIXED]
**تاریخ:** 2026-07-09
**ناحیه:** `client/src/styles/neu-components.css`, `client/src/components/ui/Input.jsx`
**شدت:** Low
**علامت (Symptom):** در فیلدهای وضعیت/اولویت به‌جای یک فلش، دو فلش رو‌به‌پایین دیده می‌شد.

**علت ریشه‌ای (Root cause):** کامپوننت `Select` یک آیکون سفارشی (`chevronDown`) رندر می‌کرد، اما فلش پیش‌فرض native `select` هم به‌دلیل نبود `appearance: none` فعال می‌ماند.

**راه‌حل (Fix):** روی `.field .neu-concave select` و `.neu-concave > select`، `appearance: none` به‌همراه `-webkit-appearance`، `-moz-appearance` و `background-image: none` اعمال شد.

**درس‌آموخته (Lesson):** وقتی برای `select` آیکون سفارشی می‌گذاریم، باید هم‌زمان native indicator را غیرفعال کنیم؛ وگرنه در مرورگرهای مختلف فلش دوبل دیده می‌شود.

### #14 — سایه باکس‌های نئومورفیک در ناحیه محتوا بریده می‌شد [FIXED]
**تاریخ:** 2026-07-08
**ناحیه:** `client/src/components/layout/AppShell.jsx`
**شدت:** Low
**علامت (Symptom):** سایهٔ بیرونی کارت‌های داخل صفحهٔ جزئیات / محتوا ناقص یا چسبیده به لبه دیده می‌شد.

**علت ریشه‌ای (Root cause):** کانتینر اسکرول (`overflow-y-auto`) فقط `px-1` / `sm:px-2` و `pb-2` داشت؛ سایهٔ convex حدود `8px` offset + `16px` blur (~۲۴px) است و بیرون از padding کلipping می‌شد. پدینگ بالا هم نبود.

**راه‌حل (Fix):** پدینگ محتوا به `p-5 sm:p-6` تا از هر چهار طرف جا برای glow سایه باشد.

**درس‌آموخته (Lesson):** روی هر parent با `overflow: auto/hidden` که فرزند نئومورفیک دارد، padding باید ≥ blur سایه باشد (اینجا ≥ `--blur` / حدود `24px`)؛ در غیر این صورت box-shadow بریده می‌شود.

### #13 — بعد از پایان تمرکز، کار در تاریخچه دیده نمی‌شد [FIXED]
**تاریخ:** 2026-07-08
**ناحیه:** `client/src/components/Detail/DetailPanel.jsx`, `LogTimeline.jsx`
**شدت:** High
**علامت (Symptom):** کاربر عنوان/توضیح را در مودال پایان تمرکز وارد می‌کرد ولی چیزی در تاریخچه ظاهر نمی‌شد.

**علت ریشه‌ای (Root cause):** وقتی `logDraft !== null` بود، `resolvedLog` متن draft قدیمی را به `LogTimeline` می‌داد و body تازه‌ی سرور (با خطوط `work:` / `focus:stopped`) نادیده گرفته می‌شد. همچنین ویرایش فقط به‌صورت خام («ویرایش دستی») بود و کارت‌های work کم‌وضوح بودند.

**راه‌حل (Fix):** بعد از `clearFocus`، `setLogDraft(null)` سپس `reload`؛ حذف ویرایش دستی؛ ویرایش عنوان/توضیح با آیکون مداد روی هر کارت.

**درس‌آموخته (Lesson):** هر جا client draft روی دادهٔ سرور اولویت دارد (`logDraft`، drafts مشابه)، بعد از mutation سروری که همان بخش را عوض می‌کند حتماً draft را clear کن — وگرنه UI کهنه می‌ماند.

### #12 — آیکون «جمع کردن منو» در سایدبار خالی [FIXED]
**تاریخ:** 2026-07-07
**ناحیه:** `client/src/components/ui/Icon.jsx`, `client/src/components/layout/Sidebar.jsx`
**شدت:** Low
**علام (Symptom):** دکمهٔ chevron بالای سایدبار فقط پس‌زمینهٔ خالی داشت؛ آیکون دیده نمی‌شد.

**علت ریشه‌ای (Root cause):** `Sidebar` از `Icon name="chevronRight"` استفاده می‌کند ولی `chevronRight` در `ICON_MAP` نبود؛ `resolveIcon` نام camelCase را برمی‌گرداند → کلاس نامعتبر `fa-chevronRight` (Font Awesome فقط `fa-chevron-right`).

**راه‌حل (Fix):** افزودن `chevronRight: 'chevron-right'` به `ICON_MAP`.

**درس‌آموخته (Lesson):** هر alias جدید در `Icon.jsx` باید صریحاً در `ICON_MAP` ثبت شود؛ fallback به نام camelCase برای FA کار نمی‌کند.

### #11 — پارس اشتباه ورودی «کار» دارای لینک (regex حریص) [FIXED]
**تاریخ:** 2026-07-07
**ناحیه:** `shared/log.js` — `parseLogLine` (الگوی `work:`)
**شدت:** Medium

**علّتام (Symptom):** برای رویداد `work:` که لینک داشت، فیلد «توضیحات» در تایم‌لاین شامل بخشِ لینک هم می‌شد (مثلاً `stats route" | link:"http://x`) و لینک درست جدا نمی‌شد. تست واحد `shared/__tests__/log.test.js` این را گرفت.

**علت ریشه‌ای (Root cause):** گروه توضیحات در regex حریص بود: `..."(.*)"(.*)$`. چون توضیحات هرگز شامل `"` نیست (در سازنده به `'` تبدیل می‌شود)، گروه حریص تا آخرین `"` رشته (انتهای لینک) پیش می‌رفت و بخش لینک را می‌بلعید.

**راه‌حل (Fix):** گروه توضیحات را non-greedy کردیم: `..."(.*?)"(.*)$`. حالا توضیحات تا اولین `"` بسته می‌شود و بقیه (شامل `| link:"..."`) به گروه سوم می‌رود و `parseWorkExtras` لینک را استخراج می‌کند.

**درس‌آموخته (Lesson):** **در پارس فیلدهای محصورشده با `"`, گروه داخلی را non-greedy (`.*?`) بگیر** تا به کوتاه‌ترین بستهٔ ممکن قناعت کند؛ حریص‌بودن وقتی چند فیلد نقل‌قولی پشت‌سر هم‌اند، فیلدهای بعدی را می‌بلعد. تست round-trip (ساخت→پارس) برای فرمت‌های سفارشی این نوع باگ را زود می‌گیرد.

### #9 — بعد از ساخت پوشه، درخت می‌پرید و همه پوشه‌ها بسته می‌شد [FIXED]
**تاریخ:** 2026-07-07
**ناحیه:** `client/src/components/Sidebar/TreeNode.jsx`، `client/src/hooks/useTree.js`، `client/src/store/useAppStore.js`
**شدت:** High

**علّتام (Symptom):** با Enter یا «افزودن» برای پوشه جدید، پوشه ساخته می‌شد ولی UI از حالت افزودن خارج می‌شد و همه پوشه‌های باز بسته می‌شدند.

**علت ریشه‌ای (Root cause):** (۱) `open` هر `TreeNode` state محلی بود — با `bumpTree()` کل درخت unmount/remount می‌شد و state از بین می‌رفت. (۲) `useTree` در هر refresh کل `loading=true` می‌گذاشت و skeleton جایگزین درخت می‌شد.

**راه‌حل (Fix):**
1. `expandedTreePaths` در Zustand + `expandTreePaths` بعد از ساخت پوشه/تسک.
2. `useTree`: skeleton فقط بار اول؛ refreshهای بعدی درخت را درجا به‌روز می‌کنند.
3. `await` روی ساخت پوشه قبل از بستن فرم inline.

**درس‌آموخته (Lesson):** state باز/بسته درخت را global نگه دار اگر درخت با key/version دوباره mount می‌شود؛ برای refetch داده، loading تمام‌صفحه نزن.

### #10 — سایدبار موبایل همیشه باز بود / ریسایز کار نمی‌کرد [FIXED]
**تاریخ:** 2026-07-07
**ناحیه:** `client/src/components/layout/Sidebar.jsx`
**شدت:** High

**علّتام (Symptom):** در موبایل منو تمام صفحه را می‌گرفت؛ در دسکتاپ کشیدن لبه برای تغییر عرض کار نمی‌کرد.

**علت ریشه‌ای (Root cause):** (۱) `end-0` در `dir=rtl` یعنی **چپ** فیزیکی — نه راست؛ drawer اشتباه جا می‌خورد و `translate-x-full` آن را پنهان نمی‌کرد. (۲) Fragment چند فرزند به flex می‌داد. (۳) یک aside هم `fixed` هم `md:relative` — تداخل breakpoint.

**راه‌حل (Fix):** دو حالت جدا: دسکتاپ `md:flex` در flex با `pointer` resize؛ موبایل `fixed right-0` + `translate-x-full` و فقط با همبرگر. wrapper واحد برای flex child. `useIsDesktop` با matchMedia.

**درس‌آموخته (Lesson):** در RTL برای «سمت راست صفحه» از `right-0` یا `start-0` استفاده کن — نه `end-0`. responsive drawer و desktop column را جدا render کن.

### #8 — UI ناگهان تیره شد بدون تغییر کد تم [FIXED]
**تاریخ:** 2026-07-07
**ناحیه:** `client/src/index.css`، `client/tailwind.config.js`، `client/src/lib/theme.js`، `client/src/components/layout/TopBar.jsx`
**شدت:** Medium

**علّتام (Symptom):** اپ از light به dark تبدیل شد در حالی که تغییرات اخیر (DetailPanel، LogTimeline، …) هیچ CSS تم را عوض نکرده بود.

**علت ریشه‌ای (Root cause):** پروژه از ابتدا فقط light بود و `color-scheme` صریح روی `:root` تنظیم نشده بود. در ویندوز/کروم با «Auto Dark Mode for Web Contents» یا تم تیرهٔ سیستم، مرورگر صفحات بدون `color-scheme: light` را خودکار تیره می‌کند — حتی وقتی Tailwind رنگ‌های light ثابت دارد. رنگ‌های hardcoded مثل `bg-white` هم در حالت تیرهٔ مرورگر ناهماهنگ می‌ماندند.

**راه‌حل (Fix):**
1. توکن‌های PM به CSS variables منتقل شد؛ Tailwind از `var(--pm-*)` استفاده می‌کند.
2. `color-scheme: light` در `:root` و `color-scheme: dark` در `.dark`.
3. toggle تم در TopBar + persist در `localStorage` (`pm-theme`) + اسکript inline در `index.html` برای جلوگیری از flash.

**درس‌آموخته (Lesson):** برای UI light-only همیشه `color-scheme: light` روی root بگذار؛ اگر تم سوییچ‌پذیر می‌خواهی، رنگ‌ها را CSS variable کن نه hex ثابت در Tailwind — و `bg-white` را با `bg-pm-bg-surface` جایگزین کن.

### #7 — ثبت کار در یادداشت می‌ماند ولی تاریخچه خالی بود [FIXED]
**تاریخ:** 2026-07-01
**ناحیه:** `client/src/lib/format.js` — `stripLogFromBody()`؛ `server/routes/item.js` — `POST /api/item/log`
**شدت:** High

**علّتام (Symptom):** با دکمه‌ی «ثبت کار»، متن در بخش «یادداشت تسک» دیده می‌شد ولی در «تاریخچه» (LogTimeline) باکسی اضافه نمی‌شد — تاریخچه عملاً بلااستفاده بود.

**علت ریشه‌ای (Root cause):** regex در `stripLogFromBody` از `(?=\n##\s|$)` با فلگ `m` استفاده می‌کرد. در JavaScript، `$` با `m` یعنی **پایان هر خط**، نه پایان رشته — پس فقط عنوان `## Log` حذف می‌شد و خطوط لاگ (`- timestamp | note: …`) داخل یادداشت باقی می‌ماندند. علاوه بر این، ثبت کار فقط از طریق بازنویسی body کلاینت بود؛ مسیر سروری `appendToLog` برای `note:` وجود نداشت.

**راه‌حل (Fix):**
1. پارس بخش Log با `findLogSectionRange` (بدون `$` گمراه‌کننده) در `format.js` و همگام‌سازی `parseLogFromBody` در `server/lib/log.js`.
2. endpoint جدید `POST /api/item/log` برای append خط `note:` از سرور.
3. `DetailPanel.handleAddWorkEntry`: ثبت در Log از API + افزودن بلوک جدا‌شده با خط افقی در یادداشت (`appendWorkNoteBlock`).

**درس‌آموخته (Lesson):** **در regexهای چندخطی، `$` با فلگ `m` را برای «تا انتهای بلوک» به‌کار نبر** — یا `\z`/پایان واقعی رشته را صریح کن، یا با `search`/`slice` محدوده‌ی بخش را پیدا کن. برای بخش‌های append-only مثل `## Log`، ترجیحاً از API سروری (`appendToLog`) استفاده کن، نه فقط بازنویسی body در کلاینت.

---

### #6 — ذخیره نشدن بدنه مارک‌داون هنگام ویرایش [FIXED]
**تاریخ:** 2026-06-30
**ناحیه:** `server/lib/files.js` — `writeItem()`
**شدت:** High

**علّتام (Symptom):** کاربر بدنه تسک را در ادیتور مارک‌داون ویرایش و ذخیره می‌کرد، ولی بعد از reload تغییرات اعمال نشده بود.

**علت ریشه‌ای (Root cause):** در `writeItem` خط `matter.stringify(existingBody || body || '', merged)` همیشه `existingBody` را ترجیح می‌داد — حتی وقتی `body` جدید از کلاینت می‌آمد.

**راه‌حل (Fix):** اگر `body !== undefined`، از `mergeBodyPreservingLog(body, existingBody)` استفاده شود تا متن ویرایش‌شده ذخیره شود و بخش `## Log` از فایل قبلی حفظ گردد.

**درس‌آموخته (Lesson):** **در writerهای merge، هرگز `existing || incoming` بدون شرط explicit برای «آیا incoming ارسال شده؟» استفاده نکن.** برای فیلدهای optional از `undefined` به‌عنوان «تغییر نده» و merge اختصاصی برای بخش‌های append-only (Log) استفاده کن.

---

### #5 — بازگشت تسک‌های نمونه پس از حذف و خالی شدن inbox [FIXED]
**تاریخ:** 2026-06-30
**ناحیه:** `server/index.js` — bootstrap seed
**شدت:** Critical

**علّتام (Symptom):** تسک‌های «خوش‌آمدید» و «تمدید بیمه ماشین» پس از حذف، گاهی دوباره ظاهر می‌شدند — مخصوصاً وقتی inbox کاملاً خالی می‌شد.

**علت ریشه‌ای (Root cause):** مورد #4 فقط اسکن inbox را درست کرد، ولی شرط seed هنوز «inbox خالی = seed دوباره» بود. پس هر بار inbox خالی می‌شد و سرور ری‌استارت می‌خورد، نمونه‌ها برمی‌گشتند.

**راه‌حل (Fix):** فایل مارکر `data/.seed-done` — seed فقط وقتی این فایل وجود ندارد (و در همان لحظه inbox خالی است) اجرا می‌شود؛ سپس مارکر نوشته می‌شود. حذف‌های بعدی دیگر seed را فعال نمی‌کنند.

**درس‌آموخته (Lesson):** **seed باید با مارکر one-shot کنترل شود، نه با «پوشه خالی است».** خالی بودن inbox یک حالت عادی کاربر است، نه سیگنال «اولین اجرا».

---

### #4 — بازگشت تسک‌های حذف‌شده‌ی inbox پس از ری‌استارت سرور [FIXED]
**تاریخ:** 2026-06-28
**ناحیه:** `server/index.js:29-33`
**شدت:** Critical

**علّتام (Symptom):** فایل‌های نمونه‌ی `_inbox` (welcome-personal-pm.md و task-renew-car-insurance.md) پس از هر ری‌استارت سرور دوباره ظاهر می‌شدند — حتی اگر کاربر آن‌ها را حذف کرده بود.

**علت ریشه‌ای (Root cause):** شرط `hasAny` در `server/index.js:29` فقط ریشه‌ی `data/` را برای فایل `.md` اسکن می‌کرد، ولی فایل‌های نمونه در `data/_inbox/` هستند. پس همیشه `false` برمی‌گشت و در هر اجرا `seedSample()` دوباره فراخوانی می‌شد → فایل‌های حذف‌شده بازنویسی/بازسازی می‌شدند.

**راه‌حل (Fix):**
1. شرط `hasAny` به اسکن `data/_inbox/` تغییر یافت (نه ریشه‌ی `data/`). اگر inbox خالی نباشد، seed نمی‌شود.
2. محافظ اضافی: قبل از `writeFileSync` هر فایل نمونه، `existsSync` چک شد — اگر فایل از قبل هست، بازنویسی نمی‌شود (idempotent).

**درس‌آموخته (Lesson):** **عملیات seed/initialization باید همیشه idempotent باشد و در محل صحیح بررسی شود.** اگر داده‌ی اولیه در زیرپوشه‌ای قرار دارد، شرط «آیا قبلاً seed شده؟» باید همان زیرپوشه را بررسی کند، نه والد را. همچنین قبل از نوشتن فایل نمونه، وجود فایل چک شود تا حتی اگر شرط اشتباه بود، خسارتی وارد نشود.

---

### #3 — دکمه‌ی «باز کردن» در صفحه‌ی امروز دو خطی می‌شد [FIXED]
**تاریخ:** 2026-06-27
**ناحیه:** `client/src/components/Today/TodayView.jsx:66`
**شدت:** Low (زیبایی‌شناختی)

**علّتام (Symptom):** در کارت تمرکز (hero) صفحه‌ی «امروز»، دکمه‌ی «باز کردن» به‌خاطر عرض کم، فشرده می‌شد و متن آن به دو خط تقسیم می‌شد.

**علت ریشه‌ای (Root cause):** دکمه داخل یک `flex` با محتوای متنی کناری قرار داشت. چون کلاس‌های `shrink-0` و `whitespace-nowrap` به آن داده نشده بود، flexbox در فضای کم، دکمه را فشرده و متن را شکسته (line-break) می‌کرد. این یک الگوی رايج در RTL است: عنصری که کنار متن طولانی flex گذاشته شده بدون `shrink-0` از بین می‌رود.

**راه‌حل (Fix):** افزودن کلاس‌های `shrink-0 whitespace-nowrap` به دکمه:
```jsx
<Button className="shrink-0 whitespace-nowrap" onClick={...}>باز کردن</Button>
```

**درس‌آموخته (Lesson):** **هر عنصر تعاملی (دکمه/آیکن/بج) که داخل یک flex/rspnext کنار متن یا محتوای متغیرالعرض قرار می‌گیرد، باید `shrink-0` بگیرد** تا فشرده نشود. اگر متن دکمه همیشه یک‌خطی باید، `whitespace-nowrap` هم همراهش بده. این قانون را در همه‌ی کامپوننت‌های UI ب‌کار ببر، مخصوصاً در RTL که فضای محدودتری هست.

---

### #2 — همه‌ی فولدرهای پروژه هنگام لود/ایجاد، باز می‌شدند [FIXED]
**تاریخ:** 2026-06-27
**ناحیه:** `client/src/components/Sidebar/TreeNode.jsx:30`
**شدت:** Medium (UX)

**علّتام (Symptom):** وقتی پروژه/تسکی ایجاد می‌شد یا صفحه رفرش می‌شد، ناگهان **همه‌ی** فولدرهای پروژه در درخت سایدبار باز می‌شدند — حتی آن‌هایی که کاربر قبلاً بسته بود. باید همه به‌صورت پیش‌فرض بسته می‌ماندند.

**علت ریشه‌ای (Root cause):** در `TreeNode.jsx`، state اولیه‌ی باز/بسته با `useState(true)` مقداردهی شده بود:
```jsx
const [open, setOpen] = useState(true); // ❌ همه از ابتدا باز
```
این یعنی هر فولدری به‌محض mount شدن باز نمایش داده می‌شد. ضمناً چون `open` یک state محلی per-node بود، بعد از refresh کامل درخت (مثلاً بعد از `bumpTree()`) همه‌ی نودها از نو mount می‌شدند و state پیش‌فرض `true` دوباره اعمال می‌گرفت.

**راه‌حل (Fix):**
1. مقدار اولیه از `true` به `isInbox` تغییر یافت — یعنی فقط صندوق ورودی (`_inbox`) به‌صورت پیش‌فرض باز است (چون تسک‌های بدون پروژه آنجا می‌روند و باید دیده شوند) و بقیه‌ی پروژه‌ها بسته می‌مانند.
2. یک حالت `effectivelyOpen = open || containsSelected` اضافه شد: اگر فولدر یا یکی از فرزندانش انتخاب‌شده باشد، خودکار باز می‌ماند تا کاربر بداند کجای درخت است.

```jsx
const [open, setOpen] = useState(isInbox); // فقط inbox پیش‌فرض باز
const containsSelected = selectedPath && selectedPath.startsWith(`${node.path}/`);
const effectivelyOpen = open || containsSelected;
```

**درس‌آموخته (Lesson):**
1. **state اولیه‌ی هر گره در یک درخت بازگشتی، باید با دقت انتخاب شود.** پیش‌فرض «باز» (`true`) برای درخت‌های بزرگ UX بدی است؛ فقط نودهای خاص (مثل inbox/پروژه‌ی فعال) باید باز باشند.
2. **وضعیت باز/بسته به‌تنهایی کافی نیست — باید «مسیر انتخاب‌شده» هم بازنگه‌داشته شود.** وقتی کاربر یک آیتم deep در درخت را انتخاب می‌کند، زنجیره‌ی والد آن باید خودکار باز شود، وگرنه گم می‌شود.
3. اگر بعداً خواستیم حالت باز/بسته بین refreshها **ماندنی** باشد، باید از localStorage یا یک map در store استفاده کنیم (الان فقط پیش‌فرض + منطق انتخاب است).

---

### #1 — امکان ساخت تسک مستقل (بدون پروژه) وجود نداشت [FIXED]
**تاریخ:** 2026-06-27
**ناحیه:** `client/src/components/Sidebar/ProjectTree.jsx`
**شدت:** High (کارکرد ناقص)

**علّتام (Symptom):** کاربر فقط می‌توانست از دکمه‌ی «پروژه جدید» در ریشه استفاده کند. برای ساخت یک تسک، باید حتماً روی یک فولدر hover می‌زد و از دکمه‌ی «+» استفاده می‌کرد. یعنی **ساختن تسک مستقل** که مستقیم به صندوق ورودی (`_inbox`) برود، از طریق UI ممکن نبود.

**علت ریشه‌ای (Root cause):** در `ProjectTree.jsx` فقط یک دکمه‌ی سطح‌بالای «پروژه جدید» وجود داشت (`addingProject` state). مسیر ساخت تسک فقط از طریق `TreeNode` و با مشخص‌کردن `parentPath` ممکن بود. منطق `handleCreateTask` نیز به `parentPath` وابسته بود و حالت «بدون والد → برود inbox» را پشتیبانی نمی‌کرد.

**راه‌حل (Fix):**
1. در `ProjectTree.jsx`، دکمه‌ی «پروژه جدید» به **دو دکمه‌ی «پروژه» و «تسک» کنار هم** تبدیل شد.
2. stateهای `addingTask` / `taskTitle` / `creatingTask` و handler `submitRootTask` اضافه شد.
3. `handleCreateTask` طوری بهبود یافت که اگر `parentPath` داده نشد، خودکار `_inbox` را به‌عنوان والد در نظر بگیرد:
   ```js
   const folder = parentPath || '_inbox';
   ```
4. ثابت `INBOX_PATH = '_inbox'` در بالای فایل تعریف شد تا رشته‌ی جادویی تکرار نشود.

**درس‌آموخته (Lesson):**
1. **هر مسیر کاربری که در نهایت یک موجودیت می‌سازد، باید یک نقطه‌ی ورودی سطح‌بالای مستقل داشته باشد.** تکیه‌بر context-menu یا hover-actionsِ داخل درخت، کاربر را مجبور به انتخاب «والد» می‌کند، درحالی‌که گاهی کاربر صرفاً می‌خواهد یک آیتم سریع بسازد.
2. **قرارداد `_inbox` باید در لایه‌ی UI هم حفظ شود:** صندوق ورودی «والد پیش‌فرض» است؛ هر تابع ساخت که والد اختیاری قبول می‌کند، باید در نبود والد به inbox برگردد. این منطق را در یک ثابت واحد (`INBOX_PATH`) نگه دار تا همه‌جا یکسان بماند.
3. **رشته‌های جادویی مثل `'_inbox'` را در یک ثابت تعریف کن** و از آن استفاده کن، نه اینکه در چندجا به‌صورت literal تکرار شوند — خطر تایپو و ناهماهنگی.

---

## ۲. موارد باز/تحت‌تحقیق (Open / Investigating)

_(هنوز موردی ثبت نشده است. اگر باگی پیدا کردی که هنوز رفع نشده، اینجا اضافه کن و علامت `[OPEN]` بده.)_

---

## ۳. الگوهای تکراری و قوانین تجمعی

این بخش، درس‌آموخته‌هایی که از چند مورد استخراج شده‌اند و به **قوانین کلی** تبدیل شده‌اند را نگه می‌دارد. هر بار که الگویی در چند مورد تکرار شد، آن را اینجا بیاور.

### قانون A — عناصر flex که نباید فشرده شوند
عناصر تعاملی (دکمه، آیکن، badge) که در یک flex/rspnext کنار محتوای متغیر قرار می‌گیرند، همیشه باید `shrink-0` بگیرند. برای دکمه‌هایی که متن یک‌خطی لازم دارند، `whitespace-nowrap` هم اضافه شود.
*(منبع: مورد #3)*

### قانون B — مقادیر اولیه‌ی state در درخت بازگشتی
در یک درخت بازگشتی، state اولیه‌ی هر گره نباید بدون دلیل «باز/فعال» باشد. فقط نودهای خاصی که کاربر انتظار دیدنشان را دارد (مثل inbox، یا نود انتخاب‌شده و زنجیره‌ی والدش) باید باز باشند.
*(منبع: مورد #2)*

### قانون C — نقطه‌ی ورودی سطح‌بالای مستقل برای هر موجودیت
هر موجودیت قابل‌ساخت (پروژه، تسک، …) باید از یک دکمه/فرم سطح‌بالای مستقل قابل‌ساخت باشد، نه فقط از داخل context-menu درخت. والد/موقعیت اختیاری باشد و در نبود آن، به یک قرارداد پیش‌فرض (مثل `_inbox`) برگردد.
*(منبع: مورد #1)*

### قانون D — رشته‌های جادویی را ثابت کن
مقادیر ثابت و مفهومی مثل `'_inbox'`، ثابت‌های status، و کلیدهای storage را در یک ماژول ثابت تعریف کن (مثل `lib/constants.js`) و از آنجا import کن — نه به‌صورت literal در چندجا.
*(منبع: مورد #1؛ تقویت‌کننده‌ی قرارداد ۸ AGENT.md)*

### قانون G — DnD در سایدبار
- **تسک → فولدر:** انتقال فایل (`POST /api/move`)
- **فولدر پروژه → فولدر هم‌سطح:** تغییر ترتیب (`POST /api/reorder` → `.tree-order.json`)
- **`_inbox`:** نه draggable، نه reorderable؛ همیشه اول لیست
*(منبع: session ۳، session ۵)*

### قانون H — auto-open مرورگر باید توسط ابزار dev انجام شود
باز کردن مرورگر با `timeout` ساده در bat خطرناک است چون سرور ممکن است هنوز آماده نباشد. بهتر است `open: true` در Vite config تنظیم شود تا مرورگر فقط وقتی باز شود که Vite واقعاً آماده باشد. همچنین `strictPort: true` جلوی انتخاب پورت تصادفی را می‌گیرد.
*(منبع: session ۴ — start.bat fix)*

### قانون I — قبل از اجرای مجدد، پروسه‌های قبلی را بکش
فایل `start.bat` باید قبل از شروع، پروسه‌های قبلی روی پورت‌های ۴۰۰۱ و ۵۱۷۳ را با `netstat` + `taskkill` بکشد تا مشکل `EADDRINUSE` پیش نیاید.
*(منبع: session ۴ — start.bat fix)*

### قانون E — seed/initialization باید idempotent و one-shot باشد
عملیات seed باید idempotent باشد (existsSync قبل از write) **و** با مارker مثل `.seed-done` فقط یک‌بار اجرا شود. «پوشه خالی» به‌تنهایی نباید trigger seed باشد.
*(منبع: مورد #4، #5)*

### قانون F — rename فقط در frontmatter
تغییر نام آیتم (پروژه/تسک) فقط با به‌روزرسانی `title` در frontmatter انجام شود، نه با تغییر نام فایل/فولدر. این روش path را ثابت نگه می‌دارد.
*(منبع: session ۳ — rename feature)*

### قانون J — پارس بخش‌های markdown با regex چندخطی
برای استخراج/حذف بلوک‌هایی مثل `## Log`، از `$` با فلگ `m` در lookahead استفاده نکن (یعنی «پایان خط» ≠ «پایان بلوک»). از helper مبتنی بر `search`/`slice` (مثل `findLogSectionRange`) یا anchor صریح انتهای رشته استفاده کن.
*(منبع: مورد #7)*
