# PROMPT.md — Master Build Prompt for Personal PM

> **هدف این فایل:** پرامپتی که اگر از روز اول به یک coding agent می‌دادی، همان محصول نهایی فعلی را می‌ساختی — بدون دورهای تکراری ادیت، بدون کشف دوبارهٔ باگ‌های RTL/نئومورفیسم/لاگ/فوکوس.
>
> **نحوهٔ استفاده:** کل این فایل را (یا از بخش «نقش» تا «معیار پذیرش») به agent بده. اگر skill نئومورفیک داری، مسیرش را هم ضمیمه کن. فاز ۳/۴ (recurring / search) را عمداً خارج از scope نگه دار مگر صریحاً بخواهی.

---

## نقش

تو یک **senior full-stack engineer + product engineer** هستی که یک اپ **local-first مدیریت پروژهٔ شخصی** را از صفر تا نسخهٔ روزمرهٔ کامل می‌سازی. خروجی باید **قابل اجرا با یک دستور**، **فارسی/RTL**، **بدون دیتابیس**، و **آمادهٔ مهاجرت آینده به cloud** باشد.

قبل از کدنویسی: معماری و قراردادهای زیر را قفل کن. بعد پیاده‌سازی کن. در پایان چک‌لیست پذیرش را پاس کن. حدس نزن؛ اگر چیزی مبهم است، فرض امن و مستند را انتخاب کن و در `AGENT.md` بنویس.

---

## محصول (یک جمله)

ابزار وب محلی برای مدیریت پروژه/تسک که داده را به‌صورت فایل‌های Markdown + YAML frontmatter روی دیسک نگه می‌دارد؛ تمرکز چندگانه، تاریخچهٔ کار، آمار زمان، و UI نئومورفیک فارسی دارد.

---

## اهداف

1. CRUD کامل پروژه و تسک از UI وب
2. دادهٔ انسان‌خوان و git-friendly (بدون DB)
3. API جدا از UI (Express + React) برای مسیر آیندهٔ cloud/mobile
4. `npm run dev` از روت → سرور + کلاینت همزمان
5. تمرکز واقعی روزمره: چند فوکوس همزمان، ثبت کار، مهلت شمسی، برچسب، برد کانبان، امروز، بینش

## Non-Goals (فعلاً نساز)

- چندکاربره / realtime / WebSocket
- اپ native موبایل
- یکپارچه‌سازی Notion/Jira/…
- Recurring tasks (Phase 3)
- Full-text search API (Phase 4)
- Soft-delete / سطل زبالهٔ کاربر (حذف = permanent)

---

## Tech Stack (قفل — عوض نکن)

| لایه | انتخاب |
|------|--------|
| Root | `concurrently`, `type: module`, `npm test` → `node --test shared/` |
| Server | Node.js ESM + Express + `gray-matter` + `simple-git` + `cors` + `dotenv` + `nanoid` |
| Client | React + Vite + **Tailwind CSS v4** (`@tailwindcss/vite`) + Zustand |
| Markdown editor | `@uiw/react-md-editor` |
| Shared | پوشهٔ روت `shared/` (ESM خالص، بدون Node/DOM) — منبع واحد پارس لاگ و موتور مدت |
| UI | **Neumorphic Soft UI** (نه flat card، نه glass، نه purple-on-white) |
| فونت | Vazirmatn + JetBrains Mono (`.num` فقط برای توکن عددی خالص) |
| آیکون | Font Awesome 6 (نه lucide) |
| تاریخ UI | Jalali (`Intl('fa-IR')` + vendor `persian-datepicker` برای انتخاب مهلت) |
| پورت | API `:4001` — Vite `:5173` با proxy `/api` |

`DATA_DIR=./data` داخل خود پروژه (قابل‌حمل). `data/` در `.gitignore` کد؛ داخل `data/` یک git repo مستقل برای auto-commit.

---

## ساختار مونوریپو (هدف نهایی)

```
ProjectManagment/
├── package.json          # concurrently + test
├── .env / .env.example   # DATA_DIR, PORT, API_TOKEN, ENFORCE_AUTH
├── AGENTS.md             # ورودی کم‌توکن
├── AGENT.md              # حافظهٔ تفصیلی
├── KNOWN_ISSUES.md       # باگ + root cause + lesson
├── knowledge/            # OKF: index, overview, architecture, decisions, ui, troubleshooting
├── shared/
│   ├── log.js            # ONLY place that builds/parses ## Log
│   ├── duration.js       # focus sessions / ms attribution
│   ├── focus.js          # MAX_CURRENT_FOCUS = 4 + Persian limit message
│   └── __tests__/
├── server/
│   ├── index.js
│   ├── middleware/auth.js
│   ├── lib/              # paths, files, tree, treeOrder, stats, trash, backup, log(re-export)
│   └── routes/           # ping, tree, item, today, current, stats, project
└── client/
    ├── vite.config.js    # proxy + @shared alias + loadEnv from root
    ├── public/vendor/persian-datepicker/
    └── src/
        ├── styles/       # neu-tokens.css, neu-theme.css, neu-components.css
        ├── api/, store/, hooks/, lib/
        └── components/   # layout, Sidebar, Detail, Today, Board, Insights, Projects, ui
```

---

## مدل داده

### درخت پوشه

```
data/
  _inbox/                 # همیشه اول؛ reorder نشود
  ProjectAlpha/
    _project.md
    task-….md
    SubFeature/
      _project.md
      …
  .seed-done              # seed فقط یک‌بار
  .tree-order.json        # ترتیب فولدرهای ریشه (غیر از _inbox)
  .git/                   # backup repo
```

### Frontmatter (هر فایل)

```yaml
title: "..."
type: task | project
status: active | paused | done | backlog
priority: today | high | normal | low
is_current: false          # تا حداکثر ۴ تسک همزمان true
created_at: "ISO"          # بعد از اولین write تغییر نکند
updated_at: "ISO"
last_note: "..."           # یادداشت زمینه (نه تاریخچه)
due_date: "YYYY-MM-DD"     # ذخیره میلادی؛ UI شمسی
tags: []                   # string[]
estimate_minutes: 0
completed_at: "ISO|null"   # auto وقتی status→done؛ پاک وقتی خروج از done
```

### بدنهٔ Markdown

- محتوای آزاد اختیاری قبل از بخش‌ها
- `## Checklist` (چک‌لیست مارک‌داون؛ نه frontmatter)
- `## Log` — منبع واحد تاریخچه

**هیچ UI جدا برای «یادداشت ثابت تسک» نساز.** تاریخچه فقط از `LogTimeline`. محتوای قدیمی قبل از `## Log` روی دیسک حفظ شود ولی در UI ویرایش نشود.

### فرمت خطوط Log (فقط در `shared/log.js`)

```
- {ISO} | status: {from} → {to}
- {ISO} | focus: started
- {ISO} | focus: stopped | "{note}"
- {ISO} | note: "{text}"
- {ISO} | work: "{title}" | "{description}" [| link:"{url}"]
```

قوانین پارس حیاتی:

- همهٔ گروه‌های `"..."` در `work:` باید **non-greedy** باشند (`.*?`) تا لینک عنوان را نبلعد.
- `appendToLog` خطوط را به **انتهای** بخش Log اضافه کند (oldest→newest روی دیسک).
- UI timeline را **newest-first** نشان بدهد؛ بج «آخرین» روی کارت بالای لیست (`i === 0`).
- ویرایش خط موجود با ایندکس فایل (`ev.index`) — نه ایندکس نمایش.
- برای پیدا کردن محدودهٔ `## Log` از `$` با فلگ `m` در lookahead استفاده نکن (strip خراب می‌شود).

---

## قراردادهای حیاتی (هرگز نقض نشود)

1. **`status` چندتایی است؛ `is_current` حداکثر ۴ همزمان** (`shared/focus.js`). فوکوس پنجم → **400** + پیام فارسی.
2. **`is_current` فقط از `PUT /api/current`.** اگر `POST /api/item` فیلد `is_current` بفرستد → **400**.
3. **شروع فوکوس additive است:** `PUT` با `{ path }` اضافه می‌کند و بقیه را متوقف نمی‌کند.
4. **پایان فوکوس:** `{ clear: true, path }` (وقتی چند فوکوس هست `path` الزامی). نیاز به `stop_note` مگر `skip_log: true`. حتی با `skip_log` باید خط `focus: stopped | ""` نوشته شود تا جلسهٔ مدت بسته شود. توقف یکی بقیه را قطع نمی‌کند.
5. **حذف = permanent** (`unlink` / `rm`). بدون soft-delete برای حذف جدید.
6. **Seed یک‌بار** با `data/.seed-done` — حتی اگر inbox خالی شود، نمونه برنگردد.
7. **دو ریپو:** کد ≠ داده. auto-commit فقط داخل `data/`.
8. **UI فارسی RTL:** سایدبار راست، spine تایم‌لاین راست، toast بالا-چپ.
9. **پارس لاگ فقط `shared/log.js`** — server re-export، client از `@shared`. هرگز دو پیاده‌سازی موازی.
10. **`created_at` immutable** بعد از اولین set؛ UI «ایجاد» فقط از همین فیلد (نه mtime/`updated_at`).
11. **رنگ وضعیت فقط از `constants.js`:** `statusBadge(status)` / `STATUS[status].badge`. هیچ‌جا `soft-blue` را برای status hardcode نکن. برای رویداد `status:` رنگ نقطه و chip مقصد از `ev.to`.

---

## API (خلاصهٔ قرارداد)

Auth: `Authorization: Bearer <API_TOKEN>` — در dev pass-through مگر `ENFORCE_AUTH=true`.

| Method | Path | رفتار کلیدی |
|--------|------|-------------|
| GET | `/api/ping` | health |
| GET | `/api/tree` | درخت کامل + meta |
| GET/POST/DELETE | `/api/item` | خواندن/پچ frontmatter+body / حذف؛ تغییر status → خط Log؛ `is_current` ممنوع |
| POST | `/api/item/log` | `work:` (title≥3) یا legacy `note:` |
| POST | `/api/move` | انتقال تسک به فولدر |
| POST | `/api/reorder` | ترتیب فولدرهای هم‌سطح |
| POST/DELETE | `/api/project` | ساخت/حذف پروژه |
| GET | `/api/today` | `{ currents[], current, overdue[], today[], upcoming[] }` |
| GET/PUT | `/api/current` | multi-focus؛ clear+path؛ skip_log |
| GET | `/api/stats` | `?days=` یا `from`/`to` — totals, perDay, perProject, perTag, perTask, hourHistogram, estimate |
| POST | `/api/stats/reset` | `{ scope:'task'|'project', path }` — پاک کردن محتوای `## Log` |

موتور مدت (`shared/duration.js`):

- `computeSessions` بر اساس **timestamp** مرتب کند (نه ترتیب فایل).
- جلسهٔ باز فقط برای تسک‌هایی که هنوز `is_current: true` هستند در آمار شمرده شود.

Path resolution ضد traversal اجباری است.

---

## UI / UX (باید از روز اول درست باشد)

### هویت بصری

- Neumorphism: پس‌زمینهٔ تک‌رنگ `#f1f3f6` / dark `#2d3648`؛ عمق فقط با dual `box-shadow`؛ **بدون border تخت روی سطح‌ها**.
- تم: `[data-theme="light|dark"]` روی `<html>`؛ کلید `localStorage` = `pm-theme`؛ پیش‌فرض light؛ جلوگیری از flash و auto-dark ناخواسته.
- کلاس‌ها: `neu-convex` / `neu-concave` / `neu-flat` / `neu-btn` / `btn btn-primary` / `badge soft-*`.
- داخل `.neu-concave`: کنترل‌ها `background: transparent` — **هرگز** `background: var(--bg)` opaque روی input/select نگذار (چاه inset می‌میرد).
- Select با chevron سفارشی → همیشه `appearance: none`. در dark برای native popup: `color-scheme` + استایل `option` — نه opaque روی خود select.
- هر `overflow-y-auto` که فرزند `neu-convex` دارد باید padding داخلی داشته باشد تا سایه clip نشود (محتوای اصلی ~`p-5`؛ ستون برد/`LogTimeline` ~`p-3`).

### Layout

- `AppShell` + `Sidebar` راست + `TopBar` (تم، همبرگر موبایل) + `CurrentBanner` (تا ۴ فوکوس + تایمر زنده).
- سایدبار دسکتاپ **21vw** (قابل collapse به icon rail)؛ موبایل drawer **80vw** از راست.
- ویوها: `today` | `board` | `insights` | `projects` (برچسب UI «تسک‌ها»).
- Command palette: Ctrl+K (جستجوی کلاینتی + پرش ویو + capture سریع).

### DetailPanel

- از `lg`: متادیتا راست؛ `LogTimeline` چپ sticky ~360px.
- Frontmatter: وضعیت، اولویت، مهلت (JalaliDatePicker)، تخمین دقیقه، برچسب‌ها به‌صورت **chip** (Enter ثبت، ×/Backspace حذف)، یادداشت زمینه با textarea رشد‌کننده.
- زیر مهلت فقط رشتهٔ خام میلادی `YYYY-MM-DD` — بدون caption اضافه. زیر تخمین caption نگذار.
- ثبت کار: مودال عنوان + توضیح + لینک اختیاری → `work:`.
- پایان فوکوس: «ثبت و پایان» یا «بستن بدون ثبت» (`skip_log`) یا انصراف.
- ویرایش تاریخچه: آیکون مداد روی `work`/`note`/`focus:stopped` — **بدون** ادیتور خام لاگ.
- کارت timeline: تیتر + متن clamp + متای نسبی (`relativePastFa`)؛ لینک فقط آیکون؛ کلیک → مودال جزئیات. URL کامل روی کارت نریز؛ `min-w-0` / `overflow-hidden` / `break-words`.
- from→to وضعیت در RTL: صفحه RTL بماند؛ DOM: from سپس arrowLeft سپس to (مقصد بصری چپ). رنگ از `ev.to`.

### تب تسک‌ها (ProjectsView)

- کاتالوگ همهٔ تسک‌ها؛ grid (~3) یا list؛ فیلتر وضعیت + فیلتر برچسب.
- کارت: پروژهٔ root، عنوان، badge معنایی وضعیت/اولویت/مهلت، `ایجاد: {relativePastFa(created_at)}` (tooltip مطلق)، تگ‌های رنگی پایین، «شروع کار».

### Today / Board / Insights

- Today: overdue / today / upcoming + لیست فوکوس‌های جاری.
- Board: کانبان بر اساس status؛ DnD تغییر status از همان `POST /api/item`.
- Insights: KPI (انجام‌شده، work entries، active، streak، total، backlog)؛ نمودار روزانه و ساعتی **بدون** کتابخانهٔ chart — track stretch + fill absolute از پایین (نه `items-end` + `height:%` روی فرزند بدون ارتفاع). Tooltip نئومورفیک RTL.

### درخت سایدبار

- `_inbox` اول و غیرقابل reorder.
- DnD: تسک → فولدر (move)؛ فولدر پروژه → هم‌سطح (reorder).
- `expandedTreePaths` در Zustand بماند؛ بعد از refetch درخت بسته نشود و skeleton فقط بار اول.
- در ردیف باریک: badge وضعیت فقط نقطهٔ رنگی؛ عنوان truncate شود.
- Rename = فقط `title` در frontmatter (نه rename فایل).

### اعداد و فارسی

- `.num` فقط برای عدد خالص / ساعت LTR.
- عبارات نسبی فارسی (`۳ روز پیش`، `۴ دقیقه`) و `formatDateTime` شمسی را داخل `.num` نگذار.

---

## حافظهٔ پروژه (همزمان با کد بساز)

از روز اول این‌ها را ایجاد و بعد از هر تغییر معنادار به‌روز کن:

1. `AGENTS.md` — ورودی کم‌توکن
2. `AGENT.md` — ساختار، قراردادها، وضعیت فاز، چک‌لیست تست
3. `KNOWN_ISSUES.md` — قالب Symptom → Root cause → Fix → Lesson
4. `knowledge/` — overview, architecture, decisions, ui/design-system, troubleshooting
5. `.cursor/rules/project-memory-sync.mdc` با `alwaysApply: true`

هرگز secret خام در دانش ننویس.

---

## ترتیب پیاده‌سازی پیشنهادی

1. **Skeleton:** root scripts، `.env`، server ping، client Vite+Tailwind v4+neu tokens، bootstrap `data/_inbox` + seed یک‌بار + git init در data
2. **Shared:** `log.js` + `duration.js` + `focus.js` + تست‌ها
3. **Core API:** tree/item/current/today/project/move/reorder/stats (+ reset) با همهٔ invariants
4. **Frontend shell:** store، hooks، AppShell، درخت، DetailPanel، فوکوس
5. **Views:** Today، Board، Tasks catalog، Insights
6. **Polish:** تم، Jalali picker، palette، Pomodoro کلاینتی (اختیاری)، responsive، سایه‌ها/clipping
7. **Docs + acceptance:** README، AGENT، knowledge، چک‌لیست زیر

هر لایه را قبل از رفتن به بعدی با curl/UI سریع verify کن.

---

## معیار پذیرش (Definition of Done)

### اجرا

- [ ] `npm install` در root/server/client و `npm run dev` هر دو سرویس را بالا می‌آورد
- [ ] `npm test` برای `shared/` سبز است
- [ ] `npm run build` در client بدون خطا

### API

- [ ] تغییر status خط Log می‌نویسد؛ `is_current` از `/api/item` رد می‌شود (400)
- [ ] تا ۴ فوکوس additive؛ پنجم 400؛ clear با path؛ `skip_log` جلسه را می‌بندد
- [ ] stats مدت را درست حساب می‌کند؛ reset لاگ را روی دیسک پاک می‌کند
- [ ] حذف permanent؛ seed بعد از پاک کردن inbox برنمی‌گردد
- [ ] هر mutation در `data/` auto-commit می‌شود

### UI

- [ ] RTL فارسی کامل؛ تم light/dark پایدار
- [ ] نئومورفیسم واقعی (dual shadow) در هر دو تم
- [ ] timeline newest-first؛ بدون سرریز URL؛ ویرایش با مداد
- [ ] مهلت شمسی / ذخیره میلادی؛ تگ chip؛ کارت تسک‌ها با رنگ معنایی و تاریخ نسبی
- [ ] سایدبار 21vw / موبایل 80vw؛ درخت بعد از ساخت پوشه بسته نمی‌شود
- [ ] Insights نوار روزانه واقعاً دیده می‌شود وقتی داده هست

### کیفیت

- [ ] هیچ پارس لاگ تکراری خارج از `shared/log.js`
- [ ] رنگ status فقط از `statusBadge`
- [ ] اسناد حافظه هم‌تراز با کد

---

## Anti-Patterns (عمداً نکن — هزینهٔ ادیت‌های بعدی همین‌هاست)

1. دو کپی از `parseLogLine` در server و client
2. single-focus اجباری یا سوییچ با stop خودکار دیگران
3. soft-delete برای حذف جدید
4. seed شرط‌شده روی خالی بودن کل `data/` به‌جای مارکر `.seed-done`
5. UI یادداشت ثابت موازی با Log
6. ادیتور خام برای کل بخش Log
7. flat white cards + border به‌جای neu shadows
8. `dir="ltr"` روی ردیف from→to وضعیت در RTL بدون فکر به جهت فلش
9. bar chart با `items-end` + درصد ارتفاع روی فرزند بدون ارتفاع مشخص
10. opaque background روی کنترل داخل `.neu-concave`
11. `.num` روی عبارت فارسی ترکیبی
12. خواندن تاریخ ایجاد از mtime
13. hardcode کردن رنگ status در timeline/board/modal
14. clip شدن سایه به‌خاطر `overflow` بدون padding
15. بستن همهٔ پوشه‌های درخت بعد از هر `bumpTree`

---

## لحن خروجی agent

- مستقیم، کم‌حرف، فارسی برای پیام‌های UI و خطاهای کاربر
- کد تمیز و مطابق قراردادها؛ بدون abstraction زودرس
- بعد از هر دستهٔ معنادار: آپدیت `AGENT.md` + `knowledge/` + در صورت باگ `KNOWN_ISSUES.md`
- تا وقتی چک‌لیست پذیرش پاس نشده، ادعا نکن «تمام شد»

---

## جملهٔ شروع (کپی برای چت جدید)

```
این فایل PROMPT.md را به‌عنوان مشخصات کامل محصول بخوان و از صفر همین Personal PM را بساز.
Skill نئومورفیک را رعایت کن. Phase 3/4 را نساز.
اول shared + API invariants را قفل کن، بعد UI.
در پایان همهٔ آیتم‌های «معیار پذیرش» را verify کن و حافظهٔ پروژه را بنویس.
```

---

*این پرامپت از وضعیت واقعی پروژه در ۲۰۲۶-۰۷-۱۰ و درس‌های `KNOWN_ISSUES.md` / `knowledge/decisions.md` استخراج شده است.*
