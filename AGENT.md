# AGENT.md — Project Memory for Personal PM

> این فایل راهنمای دائمی پروژه است. **هر agent‌ که روی این پروژه کار می‌کند باید این فایل را بخواند** و **پس از هر تغییر معنادار آن را به‌روز کند.** هدف: گم‌نشدن در ساختار و حفظ زمینه بین sessionها.
>
> 📌 **فایل‌های راهنما که باید همیشه همگام نگه داشته شوند:**
> - **`AGENTS.md`** — ورودی استاندارد و کم‌توکن پروژه برای همه ایجنت‌ها.
> - **این فایل (`AGENT.md`)** — حافظه تفصیلی legacy: ساختار، قراردادها، وضعیت فازها، تصمیمات طراحی.
> - **[`KNOWN_ISSUES.md`](./KNOWN_ISSUES.md)** — ثبت ایرادات رفع‌شده، **علت ریشه‌ای هر ایراد**، راه‌حل، و درس‌آموخته‌ها.
> - **`knowledge/`** — دانش پایدار پروژه با استاندارد OKF.
>
> ⚠️ **الزام:** پس از **هر** تغییر در کد (چه باگ‌فیکس، چه فیچر، چه ریفکتور)، **هر دو** فایل باید به‌روز شوند:
> 1. در `AGENTS.md`: اگر entrypoint یا نقشه دانش تغییر کرد، آن را به‌روز کن.
> 2. در `AGENT.md`: ساختار/قرارداد/وضعیت را اگر تغییری داده‌ای به‌روز کن.
> 3. در `knowledge/`: concept مرتبط را آپدیت کن.
> 4. در `KNOWN_ISSUES.md`: اگر باگی رفع شد یا علت مشکلی را فهمیدی، آن را با قالب بخش ۰ همان فایل ثبت کن (علت ریشه‌ای + درس‌آموخته).
>
> هدف از `KNOWN_ISSUES.md`: ساختن حافظه‌ی جمعی از اشتباهات برای **کاهش درصد خطا** در توسعه‌های بعدی. بدون ثبت علت، همان اشتباه تکرار می‌شود.

---

## ۰. وضعیت فعلی

**آخرین به‌روزرسانی:** 2026-07-12 — Insights `DistributionBars`: مدت‌زمان فقط ساعت+دقیقه (`formatDurationFa(..., { maxUnit: 'hours' })`)، بدون تبدیل به روز.

| فاز | وضعیت | توضیح |
|-----|-------|-------|
| Phase 0 — Skeleton | ✅ کامل | روت package.json، .env، server روی :4001 با /api/ping، client Vite+React+Tailwind، ساخت data/_inbox و git init در startup |
| Phase 1 — Core API + Focus Tracking | ✅ کامل | همه endpointها نوشته شد + syntax-check پاس شد |
| Phase 2 — Frontend Core + Focus UI | ✅ کامل | layout، sidebar، detail، today، App.jsx — همه ساخته و کار می‌کنند |
| Phase 3 — Recurring Tasks | ⬜ خارج از scope فعلی | |
| Phase 4 — Search | ⬜ خارج از scope فعلی | |

> پس از هر فاز، جدول بالا و چک‌لیست بخش ۶ را به‌روز کن.

---

## ۱. این پروژه چیست؟

ابزار **local-first** مدیریت پروژه‌ی شخصی. داده فایل‌های `.md` با YAML frontmatter روی دیسک است — بدون دیتابیس، بدون cloud. معماری دو-سرویسی (Express + React) برای مهاجرت آینده به cloud/mobile آماده است.

- پلن کامل: [`personal-pm-build-plan-v2.md`](./personal-pm-build-plan-v2.md)
- سیستم طراحی: Neumorphic Dashboard UI — [`knowledge/ui/design-system.md`](./knowledge/ui/design-system.md) (legacy: [`pm-ui-kit.md`](./pm-ui-kit.md))

**Scope این کار:** Phase 0 + 1 + 2 (نسخه‌ی کاربردی کامل روزمره). Phase 3 و 4 ساخته نشدند (طبق پلن، هر فاز جدا).

---

## ۲. ساختار پوشه‌ها

نشانه‌گذاری: ✅ کامل | 🟡 نیمه‌تمام | ⬜ ساخته‌نشده

```
ProjectManagment/
├── AGENTS.md                   ✅ ورودی استاندارد کم‌توکن پروژه
├── AGENT.md                    ✅ حافظه تفصیلی legacy (ساختار + قراردادها + وضعیت)
├── knowledge/                  ✅ OKF: overview, architecture, decisions, credentials, troubleshooting, ui
├── KNOWN_ISSUES.md             ✅ ثبت باگ‌ها + علت ریشه‌ای + درس‌آموخته‌ها (بعد از هر تغییر آپدیت شود)
├── personal-pm-build-plan-v2.md ✅ (موجود از قبل)
├── pm-ui-kit.md                ✅ (موجود از قبل)
├── package.json                ✅ روت: concurrently + اسکریپت dev/build/start
├── .env                        ✅ DATA_DIR=./data, PORT=4001, توکن‌ها
├── .env.example                ✅
├── .gitignore                  ✅ (data/ هم نادیده گرفته می‌شود)
│
├── data/                       ⬜ توسط سرور در اولین اجرا ساخته می‌شود
│   ├── _inbox/                 ✅ (سرور می‌سازد + ۲ فایل نمونه seed فقط یک‌بار)
│   ├── .seed-done              ✅ (مارکر seed — جلوگیری از بازگشت تسک‌های نمونه)
│   ├── .tree-order.json        ✅ (ترتیب فولدرهای پروژه در سایدبار)
│   ├── .trash/                 ✅ (legacy — فقط purge خودکار؛ حذف جدید permanent است)
│   └── .git/                   ⬜ (گیت‌ریپوی محلی backup، توسط ensureRepo)
│
├── server/                     ✅ کامل
│   ├── package.json            ✅ express, gray-matter, cors, dotenv, morgan, nanoid, simple-git
│   ├── index.js                ✅ bootstrap (dirs, seed, git) + express app + routers
│   ├── middleware/auth.js      ✅ Bearer token، pass-through تا ENFORCE_AUTH=true
│   ├── lib/
│   │   ├── paths.js            ✅ getDataDir / resolveDataPath (anti-traversal) / ensureDir / toRelPath
│   │   ├── files.js            ✅ readItem / writeItem / patchFrontmatter / appendToLog / clearItemLog
│   │   ├── log.js              ✅ re-export shared/log (+ replaceLogLineAt / clearLogSectionContent)
│   │   ├── tree.js             ✅ buildTree + scanDir + walkTasks + folder order
│   │   ├── treeOrder.js        ✅ read/write `.tree-order.json` برای ترتیب فولدرها
│   │   ├── stats.js            ✅ computeStats (perDay/project/tag/task + streak…)
│   │   ├── trash.js            ✅ purge legacy `.trash/` (۱۰ روز)
│   │   └── backup.js           ✅ ensureRepo (git init) + autoCommit (fire-and-forget)
│   └── routes/
│       ├── ping.js             ✅ GET /api/ping
│       ├── tree.js             ✅ GET /api/tree
│       ├── item.js             ✅ GET|POST|DELETE /api/item + POST /api/item/log + POST /api/move + POST /api/reorder
│       ├── today.js            ✅ GET /api/today
│       ├── current.js          ✅ GET|PUT /api/current (multi-focus تا ۴؛ clear+path؛ skip_log)
│       ├── stats.js            ✅ GET /api/stats + POST /api/stats/reset
│       └── project.js          ✅ POST|DELETE /api/project
│
└── client/                     ✅ کامل (Neumorphic UI)
    ├── package.json            ✅ react, react-dom, zustand, @uiw/react-md-editor, vite, tailwindcss@4, @tailwindcss/vite
    ├── public/vendor/persian-datepicker/ ✅ jquery + persian-date + persian-datepicker (Jalali UI)
    ├── vite.config.js          ✅ proxy /api → :4001، loadEnv از روت، tailwindcss() plugin
    ├── index.html              ✅ lang="fa" dir="rtl" + Vazirmatn + JetBrains Mono + Font Awesome 6 + flash script
    └── src/
        ├── main.jsx            ✅
        ├── App.jsx             ✅ ToastHost + AppShell + Today/Board/Insights/Projects
        ├── index.css           ✅ imports neu-tokens/theme/components + scrollbar + react-md-editor neumorphic
        ├── styles/
        │   ├── neu-tokens.css  ✅ @theme Tailwind v4 + :root CSS variables
        │   ├── neu-theme.css   ✅ [data-theme="dark"] overrides + theme-toggle icons
        │   └── neu-components.css ✅ neu-convex/concave/flat/btn + btn/badge/modal/tree/timeline
        ├── api/client.js       ✅ request + ApiError + api.{… resetStats, clearCurrent skip_log …}
        ├── lib/
        │   ├── constants.js    ✅ STATUS/statusBadge/PRIORITY/DUE_TONE_BADGE/TAG_BADGE_COLORS + OPTIONS + STOP_NOTE_MIN + VIEWS (focus cap → `@shared/focus.js`)
        │   ├── format.js       ✅ toFa / formatDateTime / parseLog / replaceLogLineAt / …
        │   ├── persianDatepicker.js ✅ lazy-load vendor Jalali picker
        │   ├── treeWalk.js     ✅ collectProjects / pickFocusTask / collectTasks / tags / search
        │   ├── theme.js        ✅ light/dark — localStorage `pm-theme` + `data-theme` روی `<html>`
        │   └── sidebarLayout.js ✅ SIDEBAR_DESKTOP_VW (21) / SIDEBAR_MOBILE_VW (80)
        ├── store/
        │   └── useAppStore.js  ✅ zustand
        ├── hooks/              ✅ useTree, useItem, useToday, useCurrent, useStats, useTheme, useMediaQuery
        ├── components/
        │   ├── ui/             ✅ Button, Card, Badge, Input, Modal, Toast, Feedback, Icon, JalaliDatePicker
        │   ├── layout/         ✅ AppShell, Sidebar, TopBar (+ theme-toggle), CurrentBanner
        │   ├── Sidebar/        ✅ ProjectTree + TreeNode
        │   ├── Detail/         ✅ DetailPanel + FrontmatterEditor + focus/log modals + LogTimeline + …
        │   ├── Projects/       ✅ ProjectsView — کاتالوگ تسک‌ها (برچسب «تسک‌ها») + DetailPanel
        │   ├── Insights/       ✅ InsightsView + ریست آمار
        │   ├── Board/          ✅ BoardView
        │   └── Today/          ✅ TodayView
```

---

## ۳. قراردادهای حیاتی (هرگز نقض نشود)

1. **`status` چندتایی است؛ `is_current` تا حداکثر ۴ تسک همزمان.** سقف سخت در `shared/focus.js` (`MAX_CURRENT_FOCUS = 4`). شروع تمرکز پنجم → **400** با پیام فارسی.
2. **`is_current` فقط از طریق `PUT /api/current` تغییر می‌کند.** `POST /api/item` اگر `is_current` در بدنه بیاید → **400**.
3. **افزودن تمرکز additive است** — `PUT /api/current` با `path` تسک را به مجموعهٔ تمرکز اضافه می‌کند و بقیه را متوقف نمی‌کند. **پایان تمرکز** با `{ clear: true, path }` (یا بدون `path` وقتی فقط یکی focused است)؛ نیازمند `stop_note` است **مگر** `skip_log: true` (جلسه با `focus: stopped | ""` بسته می‌شود). توقف یک تسک بقیه را قطع نمی‌کند.
4. **بخش `## Log` append-only برای نوشتن رویداد جدید است**؛ ویرایش عنوان/توضیح یک خط موجود از UI (آیکون مداد) مجاز است. ریست آمار (`POST /api/stats/reset`) کل محتوای Log را پاک می‌کند (heading می‌ماند). رویدادها: `status:`، `focus:`، `note:`، `work:`.
5. **حذف = permanent delete** با `fs.unlink` (تسک) یا `fs.rm` (پروژه). دیگر به `.trash/` منتقل نمی‌شود. پوشه `.trash/` legacy است و فقط purge خودکار دارد.
6. **Seed فقط یک‌بار:** فایل `data/.seed-done` بعد از اولین seed ساخته می‌شود — حتی اگر inbox خالی شود، تسک‌های نمونه دوباره ساخته نمی‌شوند.
7. **DATA_DIR گیت‌ریپوی مستقل خودش را دارد.** کد و داده‌ی کاربر دو ریپو جدا هستند.
8. **UI فارسی/RTL** — Sidebar راست، Timeline خط راست، Toast بالا-چپ. طراحی **Neumorphic Soft UI** (skill `neumorphic-dashboard-ui`): navy/pastel، بدون border روی سطح‌ها.
9. **پارس/ساخت Log فقط در `shared/log.js`** — server و client re-export/import می‌کنند. اگر فرمت را عوض کردی فقط shared را بزن و `npm test`.
10. **ترتیب فولدرهای پروژه** در `data/.tree-order.json` ذخیره می‌شود. `_inbox` همیشه اول است و قابل جابجایی نیست.
11. **DnD در سایدبار:** تسک → فولدر (انتقال)؛ فولدر پروژه → فولدر هم‌سطح (تغییر ترتیب). inbox draggable/reorderable نیست.
12. **یادداشت زمینه (`last_note`)** از `AutoResizeTextarea` در `FrontmatterEditor` استفاده می‌کند. **برچسب‌ها (`tags[]`)** با `TagChipInput` داخل همان ادیتور: Enter ثبت chip، × یا Backspace (روی ورودی خالی) حذف؛ ذخیره همچنان آرایهٔ YAML.
13. **تاریخچه (`LogTimeline`)** تنها محل ثبت کار و رویدادهاست — بخش یادداشت ثابت تسک (`TaskNotes`) حذف شد. محتوای قدیمی قبل از `## Log` در فایل‌های `.md` روی دیسک **حفظ می‌شود** (فقط UI ویرایش ندارد). پارس بخش Log در `format.js` با `findLogSectionRange` — **از `$` با فلگ `m` در lookahead استفاده نکن** (باگ strip؛ جزئیات در `KNOWN_ISSUES.md` #7).
14. **پایان تمرکز:** `EndFocusModal` → «ثبت و پایان تمرکز» (`stop_note` + `work`) یا «بستن بدون ثبت» (`skip_log: true`). «انصراف» تمرکز را نگه می‌دارد. بعد از clear، `DetailPanel` باید `logDraft` را null کند تا تاریخچه تازه دیده شود.
15. **ویرایش تاریخچه:** آیکون مداد روی کارت `work`/`note`/`focus:stopped` → `EditLogEntryModal`؛ «ویرایش دستی» خام حذف شد.
16. **`due_date` UI شمسی:** `JalaliDatePicker` (vendor تحت `public/vendor/persian-datepicker`)؛ ذخیره همچنان Gregorian `YYYY-MM-DD`.
17. **تب تسک‌ها** (`view: 'projects'`، برچسب UI «تسک‌ها»): کاتالوگ همه تسک‌ها — grid/list؛ هر کارت: پروژهٔ root، عنوان، وضعیت/اولویت/مهلت (رنگ معنایی از `STATUS`/`PRIORITY`/`DUE_TONE_BADGE`)، «ایجاد:» با `relativePastFa(created_at)` از frontmatter (نه mtime/`updated_at`)؛ برچسب‌ها به‌صورت chip رنگی (`TAG_BADGE_COLORS`) پایین کارت؛ کلیک = DetailPanel؛ «شروع کار» = focus روی همان تسک.
18. **رنگ badge معنایی + کانسیستنسی وضعیت:** نقشه فقط در `constants.js` (`STATUS` / `PRIORITY` / `DUE_TONE_BADGE`). `active`=soft-blue، `done`=soft-green، `paused`=soft-orange، `backlog`=soft-slate؛ اولویت `today`/`high`=soft-red، `normal`=soft-orange، `low`=soft-slate؛ مهلت overdue=soft-red، today=soft-orange، soon=soft-blue، later=soft-slate. **هر UI وضعیت** (`StatusBadge`، نقطهٔ timeline برای `status:`، chipهای from/to در مودال لاگ، هدر ستون برد) باید از `statusBadge(status)` / `STATUS[status].badge` استفاده کند — `soft-*` را برای وضعیت hardcode نکن. برای رویداد تغییر وضعیت، رنگ نقطه و chip مقصد از `ev.to` است. در `ProjectTree`، `.tree-status-badge` با `@container tree-row (max-width: 280px)` متن را مخفی می‌کند و فقط نقطه رنگی می‌ماند؛ کارت‌های تسک همچنان متن کامل دارند.
19. **ریست آمار:** `POST /api/stats/reset` با `{ scope:'task'|'project', path }` — پاک کردن `## Log`؛ برای پروژه همه تسک‌های زیرپوشه.
20. **تم UI:** پیش‌فرض light؛ toggle در `TopBar` (`.theme-toggle` با آیکون ماه/خورشید FA6). ترجیح در `localStorage` کلید `pm-theme`. توکن‌ها در `client/src/styles/neu-*.css`؛ `data-theme` روی `<html>` (نه class `.dark`). Tailwind v4 `@theme` + `@tailwindcss/vite`.
21. **سایدبار:** دسکتاپ **۲۱٪** عرض viewport (`21vw`)؛ موبایل drawer **۸۰٪** (`80vw`) از `right-0` + همبرگر.
22. **باز/بسته بودن پوشه‌های درخت** در `expandedTreePaths` (Zustand) — بعد از `bumpTree` نباید بسته شوند.
23. **`created_at` پس از اولین نوشتن تغییر نمی‌کند.** `writeItem` مقدار موجود را حفظ می‌کند؛ `updated_at` جداگانه به‌روز می‌شود. UI تاریخ ایجاد را فقط از `created_at` می‌خواند.

---

## ۴. اجرا و توسعه

```bash
# نصب وابستگی‌ها (سه سطح)
npm install                    # root (concurrently)
npm install --prefix server
npm install --prefix client

# اجرای همزمان سرور + کلاینت از روت
npm run dev
#   → server  http://localhost:4001
#   → client  http://localhost:5173

# تست سریع API
curl http://localhost:4001/api/ping
curl http://localhost:4001/api/tree -H "Authorization: Bearer dev-token-change-me-before-deploy"
```

> کلاینت Vite پراکسی `/api` را به `:4001` می‌فرستد، پس در مرورگر فقط `localhost:5173`.
> در اولین اجرای سرور، `data/` + `data/_inbox/` ساخته می‌شود، ۲ فایل نمونه seed می‌شود، و `git init` داخل `data/` اجرا می‌شود.

### اجرای خودکار به‌روزرسانی حافظه پروژه

دو لایه برای اینکه agentها `AGENT.md` / `KNOWN_ISSUES.md` را فراموش نکنند:

1. **Cursor rule (همیشه فعال):** `.cursor/rules/project-memory-sync.mdc` با `alwaysApply: true` — در هر session به agent تزریق می‌شود.
2. **Git hook (اختیاری، یک‌بار فعال‌سازی):**
   ```bash
   git config core.hooksPath .githooks
   ```
   اگر `client/` یا `server/` در commit باشد ولی هیچ‌کدام از `AGENT.md` / `KNOWN_ISSUES.md` آپدیت نشده باشند، commit رد می‌شود.

### تست دستی کلیدی (curl)
```bash
TOKEN="dev-token-change-me-before-deploy"
H="Authorization: Bearer $TOKEN"

# تغییر وضعیت → باید خط Log اضافه کند
curl -s -X POST localhost:4001/api/item -H "$H" -H "Content-Type: application/json" \
  -d '{"path":"_inbox/welcome-personal-pm.md","frontmatter":{"status":"paused"}}'

# رد کردن is_current از طریق /api/item → باید 400 بدهد
curl -s -X POST localhost:4001/api/item -H "$H" -H "Content-Type: application/json" \
  -d '{"path":"_inbox/welcome-personal-pm.md","frontmatter":{"is_current":true}}'

# افزودن تمرکز (additive) → فقط path کافی است؛ بقیه را متوقف نمی‌کند
curl -s -X PUT localhost:4001/api/current -H "$H" -H "Content-Type: application/json" \
  -d '{"path":"_inbox/welcome-personal-pm.md"}'

# افزودن تمرکز دوم
curl -s -X PUT localhost:4001/api/current -H "$H" -H "Content-Type: application/json" \
  -d '{"path":"_inbox/task-renew-car-insurance.md"}'

# پایان یک تمرکز مشخص
curl -s -X PUT localhost:4001/api/current -H "$H" -H "Content-Type: application/json" \
  -d '{"clear":true,"path":"_inbox/welcome-personal-pm.md","skip_log":true}'
```

---

## ۵. مدل داده (frontmatter)

```yaml
---
title: "..."
type: task | project
status: active | paused | done | backlog
priority: today | high | normal | low
is_current: false
created_at: "ISO"
updated_at: "ISO"
last_note: "..."
recurrence: weekly | monthly   # Phase 3 (خارج از scope فعلی)
due_date: "YYYY-MM-DD"         # Phase 3
---
```

---

## ۶. چک‌لیست تست (بر اساس پلن)

### Phase 0
- [ ] `npm run dev` هر دو پروسه را اجرا می‌کند
- [ ] `localhost:5173` پیام «Connected ✓» نشان می‌دهد
- [ ] `data/_inbox` ساخته شده و `data/` یک گیت‌ریپو است

### Phase 1
- [ ] `GET /api/tree` کل درخت را برمی‌گرداند (شامل `_inbox`)
- [ ] `POST /api/item` با تغییر status، خط درست به `## Log` اضافه می‌کند
- [ ] `POST /api/item/log` با `title` ≥۳ کاراکتر، خط `work:` به `## Log` اضافه می‌کند
- [ ] `POST /api/item/log` با legacy `text` ≥۳ کاراکتر، خط `note:` اضافه می‌کند
- [ ] `PUT /api/current` با `{ clear:true, path }` + `stop_note` معتبر → فقط همان فوکوس پاک + خطوط لاگ
- [ ] `PUT /api/current` با `{ clear:true, path }` + `skip_log: true` → فوکوس پاک؛ `focus: stopped` برای بستن مدت
- [ ] `POST /api/item` با `is_current` در بدنه → 400
- [ ] `PUT /api/current` با `path` وقتی ۴ تسک already current → 400 + پیام سقف
- [ ] `PUT /api/current` با `path` وقتی ۱–۳ تسک current → additive (بدون stop دیگران)
- [ ] `POST /api/stats/reset` scope=task|project → Log خالی + آمار صفر
- [ ] `DELETE /api/item` فایل را برای همیشه حذف می‌کند (نه soft-delete)
- [ ] بعد از هر تغییر، `git log -1` در `data/` یک commit جدید نشان می‌دهد
- [ ] `GET /api/today` و `GET /api/current` آرایهٔ `currents` (+ `current` سازگار) برمی‌گردانند

### Phase 2
- [ ] درخت کامل در سایدبار رندر می‌شود (شامل `_inbox`)
- [ ] دکمه‌ی «+» یک تسک جدید می‌سازد
- [ ] افزودن تمرکز پنجم با پیام فارسی مسدود می‌شود؛ توقف یکی بقیه را قطع نمی‌کند
- [ ] بنر «در حال کار روی» تا ۴ تسک را لیست می‌کند
- [ ] Log timeline بین رویدادهای status و focus تمایز دارد
- [ ] نمای Today بارگذاری و کلیک‌پذیر است
- [ ] ثبت کار دستی: عنوان + توضیح + لینک اختیاری در مودال «ثبت کار»
- [ ] پایان تمرکز: ثبت کار در تاریخچه دیده می‌شود؛ «بستن بدون ثبت» بدون خط جدید
- [ ] آیکون مداد در تاریخچه عنوان/توضیح را ویرایش می‌کند؛ «ویرایش دستی» نیست
- [ ] مهلت انجام با تقویم شمسی؛ ذخیره YYYY-MM-DD میلادی
- [ ] برچسب‌ها: Enter → chip رنگی؛ × یا Backspace (ورودی خالی) حذف؛ ذخیره `tags[]`؛ بدون caption راهنما
- [ ] تب تسک‌ها: ویو کارت/لیست؛ هر کارت یک تسک؛ کلیک جزئیات؛ شروع کار → تمرکز
- [ ] TaskCard: وضعیت/اولویت/مهلت با رنگ معنایی (نه همه soft-blue)؛ برچسب‌ها chip رنگی پایین کارت؛ «ایجاد:» نسبی (`امروز`/`دیروز`/`N روز پیش`) از `created_at`
- [ ] تب تسک‌ها: فیلتر وضعیت (همه / فعال / متوقف / انجام‌شده / بک‌لاگ) + فیلتر برچسب اختیاری؛ خالی → EmptyState با پاک کردن فیلتر
- [ ] بینش: حداقل ۳ پروژه/تسک وقتی داده هست؛ ریست با تأیید مودال
- [ ] بینش: «زمان تمرکز روزانه» نوار + max سمت چپ + tooltip؛ «ساعات پربازده» برچسب ۰–۲۳ + tooltip ساعت/مدت
- [ ] باکس «اکنون…» در امروز برای `last_note` بلند اسکرول داخلی دارد
- [ ] یادداشت زمینه با رشد متن، textarea را بزرگ‌تر می‌کند (maxHeight)
- [ ] فولدرهای پروژه با drag-and-drop قابل مرتب‌سازی هستند
- [ ] حذف تسک/پروژه permanent است و تسک‌های نمونه پس از حذف برنمی‌گردند
- [ ] `DetailPanel`: ستون اصلی (عنوان، frontmatter، ذخیره) راست؛ تاریخچه (`LogTimeline`) در ستون چپ با عرض ~۳۶۰px (باز) یا نوار ~۵۲px (بسته)، sticky و اسکرول داخلی؛ باز/بسته افقی از چپ
- [ ] دکمه‌ی تم در TopBar بین light/dark سوییچ می‌کند و بعد از reload حفظ می‌شود
- [ ] ساخت پوشه/زیرپروژه: پوشه‌های باز باز می‌مانند؛ درخت skeleton نمی‌زند
- [ ] سایدبار دسکتاپ ~۲۱٪ عرض صفحه؛ drawer موبایل ~۸۰٪ هنگام باز شدن
- [ ] موبایل: همبرگر منو را باز می‌کند؛ overlay و انتخاب آیتم منو را می‌بندد

### Neumorphic UI (2026-07-07)
- [ ] `npm run build` در `client/` بدون خطا
- [ ] سایه‌های dual-shadow در light و dark قابل مشاهده‌اند (کارت‌ها، دکمه‌ها، inputها)
- [ ] آیکون‌های Font Awesome در TopBar، درخت، timeline رندر می‌شوند
- [ ] ProjectTree: ردیف‌های درخت `min-height: 46px` با آیکون‌های بزرگ‌تر (`18px` نوع نود، `16px` اکشن/chevron) و پدینگ wrapper کمتر (`px-1.5 py-0.5`)
- [ ] ProjectTree: در سایدبار باریک / ردیف عمیق، badge وضعیت فقط نقطه رنگی است و عنوان تسک truncate می‌شود نه متن badge؛ hover روی نقطه برچسب کامل را نشان می‌دهد؛ کارت‌های «تسک‌ها» همچنان متن کامل دارند
- [ ] ProjectTree: hover روی ردیف فولدر/تسک (دکمهٔ عنوان) نام کامل را در tooltip بومی (`title`) نشان می‌دهد — مخصوصاً وقتی indent تو‌در‌تو عنوان را truncate کرده
- [ ] `.num` فقط روی توکن عددی خالص (شمارنده/ساعت/لینک LTR)؛ نه روی `formatDateTime` یا عبارات ترکیبی فارسی
- [ ] `LogTimeline`: newest بالا؛ بج «آخرین» روی کارت اول؛ ویرایش با `ev.index` فایل
- [ ] `LogTimeline` کارت: بدون سرریز URL؛ لینک فقط آیکون؛ متا نسبی؛ کلیک → جزئیات + ویرایش
- [ ] `LogTimeline`: توضیح چندخطی در «ثبت کار» به‌صورت تیتر+توضیح (نه متن خام `work:`)؛ مداد ویرایش دارد
- [ ] تم dark: `[data-theme="dark"]` — بدون flash هنگام reload
- [ ] تم dark: `Select` / `Input` / `Textarea` / `JalaliDatePicker` پس‌زمینه `var(--bg)` و متن خوانا؛ popup تاریخ هم تم‌دار

---

## ۷. نکات برای agent بعدی

- اگر فاز جدیدی اضافه می‌کنی، اول جدول بخش ۰ و چک‌لیست بخش ۶ را به‌روز کن.
- هر endpoint/کامپوننت جدید را در بخش ۲ (ساختار) ثبت کن.
- اگر قرارداد بخش ۳ را تغییر دادی، حتماً علت و تاریخ را ذکر کن.
- `data/` را هرگز به گیت‌ریپوی کد اضافه نکن (هم در `.gitignore` هم منطقاً).
- 🔴 **الزام ثبت باگ‌ها:** اگر باگی پیدا و رفع کردی، یا علت یک رفتار اشتباه را کشف کردی، حتماً در [`KNOWN_ISSUES.md`](./KNOWN_ISSUES.md) ثبت کن — با علت ریشه‌ای و درس‌آموخته (قالب در بخش ۰ همان فایل). **بدون استثنا.** هدف: جلوگیری از تکرار همان اشتباه در آینده. اگر درس‌آموخته‌ای الگوی تکراری شد، آن را در بخش ۳ (الگوهای تجمعی) `KNOWN_ISSUES.md` به‌عنوان یک «قانون» بیاور.
- 🔴 **هر دو فایل را آپدیت کن:** پس از پایان کار، `AGENT.md` (ساختار/وضعیت) و `KNOWN_ISSUES.md` (باگ‌های جدید) را مرور و به‌روز کن.

---

## ۸. 👉 کارهای باقی‌مانده (Phase 3+)

Phase 2 کامل است. موارد زیر برای فازهای بعدی:

- **Phase 3:** recurring tasks، due_date
- **Phase 4:** search
- **اختیاری:** UI مرور `.trash/` legacy (حذف جدید permanent است)

---

## ۹. تصمیمات طراحی ثبت‌شده در طول ساخت

- **DATA_DIR = `./data`** (داخل خود پروژه) — طبق درخواست کاربر، نه `~/Workspace`. علت: کل پروژه (کد+داده) قابل‌حمل باشد. گیت‌ریپوی data مستقل از کد باقی می‌ماند.
- **`data/` در `.gitignore`** کد است تا با گیت‌ریپوی کد قاطی نشود.
- **server `type: module`** و همه‌چیز ESM است.
- **parseLogLine دو نسخه دارد** (server + client) چون سمت کلاینت نمی‌تواند مستقیماً `server/lib/log.js` را import کند. این‌دو عمداً منعکسِ هم نوشته شده‌اند (قرارداد ۸).
- **seed دو فایل نمونه** در `_inbox` در اولین اجرا، برای تست فوری UI.
- **vite.config.js از `loadEnv(mode, '..', '')` استفاده می‌کند** تا `VITE_*` از `.env` روت (یک سطح بالاتر) خوانده شود.
- **`api/client.js` در dev از پراکسی same-origin (`/api`) و در غیر dev از `VITE_API_URL` مطلق استفاده می‌کند.**

---

### تصمیمات ثبت‌شده در session ۲ (۲۰۲۶-۰۶-۲۷): فیچر + رفع باگ سایدبار/امروز

- **دو دکمه‌ی مستقل «پروژه» و «تسک» در ریشه‌ی `ProjectTree`** (به‌جای یک دکمه‌ی تنها «پروژه جدید»). علت: کاربر بتواند تسک مستقل بسازد. علت ریشه‌ای و کاملِ چرایی در `KNOWN_ISSUES.md` مورد #1.
- **فولدرها به‌صورت پیش‌فرض بسته‌اند (`useState(isInbox)`)** به‌جای باز. فقط `_inbox` باز می‌ماند. علاوه بر این، فولدرِ خودِ آیتم انتخاب‌شده (و زنجیره‌ی والدش) خودکار باز می‌ماند (`effectivelyOpen = open || containsSelected`). علت کامل در `KNOWN_ISSUES.md` مورد #2.
- **ثابت `INBOX_PATH = '_inbox'`** در `ProjectTree.jsx` تعریف شد تا رشته‌ی جادویی تکرار نشود؛ `handleCreateTask` در نبود `parentPath` به inbox برمی‌گردد.
- **دکمه‌های تعاملی در flex باید `shrink-0 whitespace-nowrap` بگیرند** تا فشرده/دوخطی نشوند (قانون A در `KNOWN_ISSUES.md`؛ مورد #3 نمونه‌ی آن در `TodayView`).

### تصمیمات ثبت‌شده در session ۳ (۲۰۲۶-۰۶-۲۸): rename + DnD + رفع باگ seed

- **رفع باگ seed (#4):** شرط `hasAny` به جای ریشه‌ی `data/`، زیرپوشه‌ی `data/_inbox/` را اسکن می‌کند + محافظ `existsSync` قبل از نوشتن فایل نمونه. علت کامل در `KNOWN_ISSUES.md` مورد #4.
- **Rename = فقط تغییر `title` در frontmatter** (نه تغییر نام فایل/فولدر). این روش ایمن است چون path ثابت می‌ماند و `selectedPath`/`current` خراب نمی‌شود. برای پروژه‌ها، فایل `_project.md` در مسیر پروژه ویرایش می‌شود.
- **Drag-and-drop فقط برای task → folder** (نه folder → folder). از HTML5 DnD API بومی استفاده شده بدون کتابخانه. تسک‌ها `draggable`، فولدرها `drop target`. اگر فایل هم‌نام در مقصد وجود داشت، suffix `-timestamp` اضافه می‌شود.
- **Endpoint جدید `POST /api/move`:** دریافت `{ from, to }` (هر دو relative path)، انتقال با `fs.rename`، autoCommit بعد از انتقال.

### تصمیمات ثبت‌شده در session ۴ (۲۰۲۶-۰۶-۲۸): رفع باگ start.bat

- **start.bat ساده‌سازی شد:** پیام گیج‌کننده‌ی ثابت EADDRINUSE حذف شد. اکنون قبل از شروع، پروسه‌های قبلی روی پورت‌های ۴۰۰۱ و ۵۱۷۳ را با `netstat` + `taskkill` می‌کشد.
- **vite.config.js:** `open: true` اضافه شد تا مرورگر خودکار وقتی Vite آماده باشد باز شود (نه با timeout ساده). `strictPort: true` جلوی انتخاب پورت تصادفی را می‌گیرد.

### تصمیمات ثبت‌شده در session ۵ (۲۰۲۶-۰۶-۳۰): UX بهبود + حذف دائم + folder reorder

- **AutoResizeTextarea برای `last_note`:** فیلد «یادداشت زمینه» با `scrollHeight` رشد می‌کند؛ `resize-none overflow-hidden` تا متن کامل دیده شود.
- **Folder reorder در سایدبار:** فولدرهای `type: project` draggable هستند؛ drop روی فولدر هم‌سطح → `POST /api/reorder` → `data/.tree-order.json`. `_inbox` ثابت در بالا و غیرقابل جابجایی.
- **مارک‌داون body — UX فارسی:** `@uiw/react-md-editor` با CSS سفارشی `.pm-markdown-editor` — line-height 2، فاصله پارagraph/list، blockquote RTL، preview RTL. باگ save: `writeItem` اکنون `mergeBodyPreservingLog` می‌زند (قبلاً `existingBody` همیشه بر body جدید غلبه می‌کرد).
- **حذف permanent:** `DELETE /api/item` → `fs.unlink`؛ `DELETE /api/project` → `fs.rm`. UI دیگر «سطل بازیافت» نشان نمی‌دهد.
- **Seed یک‌بار:** `data/.seed-done` marker — حتی با inbox خالی، تسک‌های نمونه (welcome + بیمه) دوباره ساخته نمی‌شوند. علت کامل در `KNOWN_ISSUES.md` مورد #5.

### تصمیمات ثبت‌شده در session ۶ (۲۰۲۶-۰۷-۰۴): پاک‌سازی هدر جزئیات تسک

- **هدر `DetailPanel` فقط عنوان تسک را نشان می‌دهد.** مسیر فایل (`path`) دیگر بالای عنوان نمایش داده نمی‌شود، چون برای کاربر نهایی نویز بود و فقط عنوان frontmatter/نام آیتم لازم است.
- **در `LogTimeline`، تاریخچه اول است؛ سپس فقط «ثبت کار».** ویرایش هر رویداد با آیکون مداد روی کارت (نه ویرایش خام کل لاگ). نمایش **newest-first** (مرتب‌سازی بر اساس `timestamp` نزولی؛ نه فرض ترتیب فایل)؛ بج «آخرین» روی `i === 0`. ایندکس ویرایش = ترتیب فایل (`ev.index`)، نه ایندکس نمایش.

### تصمیمات ثبت‌شده در session ۷ (۲۰۲۶-۰۷-۰۵): چیدمان دوستونه جزئیات تسک

- **`DetailPanel` دو ستونه (از `lg` به بالا):** ستون اصلی (اول در DOM = راست در RTL): عنوان، `FrontmatterEditor`، نوار ذخیره/حذف. ستون کناری (دوم = چپ در RTL): `LogTimeline` با `variant="side"`، عرض ثابت `360px`، `sticky top-5`، `max-h` viewport و اسکرول داخلی روی لیست رویدادها.
- **`LogTimeline` prop `variant`:** مقدار پیش‌فرض `inline`؛ `side` برای ستون کناری — هدر و دکمه‌ها ثابت، فقط timeline اسکرول می‌شود.
- **`LogTimeline` جمع‌شونده افقی (side):** `DetailPanel` عرض aside را با `transition-[width]` بین `52px` (بسته) و `360px` (باز) عوض می‌کند — جمع به چپ، باز شدن به راست. حالت بسته: نوار عمودی با `chevronRight` + آیکون history + «تاریخچه» با `writing-mode: vertical-rl`. حالت باز: هدر با `chevronLeft` برای بستن. موبایل (`< lg`): همان toggle ولی هدر افقی فشرده. پیش‌فرض بسته؛ `pm-history-open`؛ props اختیاری `open` / `onToggle`.
- **`LogTimeline` فاصله عمودی لیست:** wrapper دور `ol.timeline-spine` کلاس `py-3` دارد تا سایهٔ کارت اول/آخر زیر `overflow-y-auto` بریده نشود (بدون تغییر تراز خط spine).
- **`LogTimeline` کارت رویداد:** فقط تیتر + متن (`line-clamp`) + متا `relativePastFa` (بیش از ۳۰ روز → شمسی). لینک روی کارت فقط آیکون؛ URL در مودال جزئیات. `.timeline-card` دارای `min-width: 0` و `overflow: hidden`. مداد برای `work` / `note` / `focus:stopped`؛ از مودال جزئیات هم «ویرایش» باز می‌شود.
- **پارس `work:`:** هر دو گروه عنوان و توضیحات non-greedy (`"(.*?)"`) — عنوان greedy با لینک، `" | "desc` را می‌بلعد (#11 + #26). فیلدهای متنی با `sanitizeLogField` تک‌خطی می‌شوند؛ `splitLogLines` خطوط ادامه‌دار را دوباره به هم می‌چسباند؛ پارس fallback برای `"` بسته‌نشده (#29).
- **موبایل (`< lg`):** ستون‌ها زیر هم — اصلی بالا، تاریخچه پایین با `border-t`.

### تصمیمات ثبت‌شده در session ۸ (۲۰۲۶-۰۷-۰۷): پدینگ عمودی سایدبار

- **`.side-nav-item`:** پدینگ عمودی از `8px` به `16px` (افقی `12px` بدون تغییر) — دکمه‌های «امروز» و «پروژه‌ها».
- **`.btn-dashed.btn-sm`:** پدینگ عمودی از `7px` به `14px` (افقی `14px`) — فقط دکمه‌های «پروژه»/«تسک» در `ProjectTree`؛ `.btn-sm` سراسری دست‌نخورده ماند.
- **`.tree-row`:** ارتفاع ردیف از `height: 32px` به `min-height: 64px`؛ نشانگر انتخاب `top/bottom` از `4px` به `8px`.
- **`TreeNode` indent:** `padding-inline-start` از `depth × 16 + 8` به `depth × 32 + 16` (پایه `8px`→`16px`، هر سطح `16px`→`32px`)؛ فرم افزودن فرزند همان نسبت در `margin-inline-start`.

### session ۱۱ (۲۰۲۶-۰۷-۰۷): فاز C + سایدبار جمع‌شونده

**فاز C (عمق تسک):**
- `client/src/lib/checklist.js` — پارس/ساخت `## Checklist` (`- [ ]`/`- [x]`)، `buildBodySections`، `checklistProgress`.
- `ChecklistEditor.jsx` — زیرتسک با نوار پیشرفت + ذخیره خودکار در `DetailPanel`.
- `client/src/lib/treeWalk.js` — `collectProjects`, `pickFocusTask`, `collectTasks`, `collectAllTags`, `filterTreeByTag`, `searchTasks`.
- `ProjectTree` — نوار chip فیلتر برچسب.
- `CommandPalette.jsx` — `Ctrl+K`، جستجو، پرش نما، ساخت سریع با `+ عنوان` در inbox. state: `paletteOpen` در Zustand.
- `BoardView.jsx` — Kanban چهار ستون (backlog/active/paused/done)، HTML5 DnD → `POST /api/item` تغییر status + خط لاگ. لیست اسکرول داخل هر ستون `p-3` دارد تا سایهٔ `neu-convex` کارت‌ها زیر `overflow-y-auto` بریده نشود (همان الگوی LogTimeline / #14).

**سایدبار جمع‌شونده (دسکتاپ):**
- `sidebarCollapsed` + `toggleSidebarCollapsed` در Zustand؛ persist `localStorage pm-sidebar-collapsed`.
- عرض جمع: `SIDEBAR_COLLAPSED_PX` (72px) — rail آیکون؛ درخت و دکمه‌های ساخت مخفی.
- دکمه chevron در بالای سایدبار؛ CSS: `.side-nav-item--collapsed`, `.sidebar--collapsed`. آیکون: `chevronRight` / `chevronLeft` در `Icon.jsx` (`ICON_MAP`).

**مسیرها/ناوبری:** `board` در `VIEWS` + `App.jsx` + `Sidebar` nav.

**تأیید:** `npm test` + `npm run build --prefix client`.

### session ۱۰ (۲۰۲۶-۰۷-۰۷): نقشه‌راه توسعه — فاز A + B + D1

**فاز A (موتور زمان و سنجش):**
- پوشه‌ی جدید `shared/` (ESM، مستقل از فریمورک) = منبع یگانه‌ی حقیقت:
  - `shared/log.js` — سازنده‌ها + پارسر لاگ (`parseLogLine`, `splitLogLines`, `findLogSectionRange`, `parseLogFromBody`). `server/lib/log.js` فقط re-export می‌کند؛ `client/src/lib/format.js` با alias `@shared` import می‌کند. **دیگر پارسر را در دو جا ننویس** (قرارداد ۹ حالا ساختاری تضمین شده).
  - `shared/duration.js` — موتور جلسه/مدت تمرکز: `computeSessions` (sort زمانی + `countOpen`)، `totalFocusMs`, `attributeMsByDay`, `openSessionSince`, `formatClock`, `formatDurationMs`.
  - `shared/focus.js` — `MAX_CURRENT_FOCUS = 4` + پیام فارسی سقف تمرکز.
  - `shared/__tests__/` — تست با `node --test`. روت `package.json` اکنون `type: module` و اسکریپت `test`.
- `server/lib/stats.js` + `GET /api/stats?days=|from=&to=` — آمار زمان بر روز/پروژه/برچسب/تسک + streak + context-switch + ساعت اوج + برآورد vs واقعی.
- frontmatter افزایشی: `due_date`, `tags[]`, `estimate_minutes`, `completed_at` (خودکار هنگام done). `pickDisplayMeta` در `tree.js` این‌ها را حمل می‌کند.
- Vite: alias `@shared` + `server.fs.allow: [repoRoot]`.

**فاز B (مدیریت زمان):**
- تاریخ‌ها **شمسی** با `Intl('fa-IR')`: `formatDateTime`، `formatJalali`، `formatJalaliShort`، `dueLabel`، `dueDaysDiff`، `relativePastFa`، `formatDurationFa` (اختیاری `{ maxUnit: 'hours' }` برای بدون‌روز — Insights توزیع پروژه/برچسب).
  - `relativePastFa(iso)` → «امروز» / «دیروز» / «N روز پیش» (تا ۳۰ روز) یا تاریخ مطلق؛ برای `created_at` روی TaskCard. خروجی را داخل `.num` نگذار.
- `GET /api/today` → `{ current, currents[], overdue, today, upcoming }` (هر current با `since`).
- `GET /api/current` → `{ currents[], current }`؛ هر آیتم `since` (شروع جلسه‌ی باز همان تسک).
- Zustand: `currents[]` (+ `current` = اولی برای سازگاری).
- `FrontmatterEditor`: مهلت، برآورد زمان، برچسب‌ها.
- تایمر زنده: `hooks/useNow.js` + `components/ui/LiveClock.jsx` در `CurrentBanner` و hero امروز.
- پومودورو: `components/Today/PomodoroCard.jsx` (client-only، localStorage `pm-pomodoro`). ثابت‌ها در `constants.js` (`POMODORO`, `POMODORO_MODE`).
- `TodayView` بازنویسی شد: hero + پومودورو + سه بخش عقب‌افتاده/امروز/۷روز.

**فاز D1 (داشبورد بینش):**
- `components/Insights/InsightsView.jsx` + `hooks/useStats.js`. نمودارهای نئومورفیک inline (track مقعر + fill گرادیانت، بدون کتابخانه‌ی chart طبق اسکیل). `DistributionBars` از `--gradient-orange` (زرد-نارنجی پالت) استفاده می‌کند؛ توکن در `neu-tokens.css`. مدت‌زمان ردیف‌های توزیع پروژه/برچسب: `formatDurationFa(..., { maxUnit: 'hours' })` (بدون تبدیل به روز).
- **KPI بالای صفحه (۶ کارت):** تسک انجام‌شده، ثبت کار، در جریان، روزهای پیاپی، کل تسک‌ها، بک‌لاگ — از `GET /api/stats` (`doneCount`, `workEntryCount`, `activeCount`, `streakDays`, `totalTaskCount`, `backlogCount`). streak = روزهای متوالی با فعالیت (کار/انجام/تمرکز).
- nav جدید «بینش» در `Sidebar`؛ `App.jsx` بر اساس enum `view` رندر می‌کند (`today`/`insights`/`projects`؛ `board` رزرو فاز C).
- آیکون‌های جدید در `Icon.jsx` (clock, chartLine, tags, fire, …).

### session ۱۲ (۲۰۲۶-۰۷-۰۸): به‌روزرسانی‌های کارکردی UX/API

- **پدینگ محتوای اصلی (`AppShell`):** اسکroller محتوا از `px-1 pb-2 sm:px-2` به `p-5 sm:p-6` تا سایهٔ بیرونی نئومورفیک (≈۲۴px) زیر `overflow-y-auto` بریده نشود؛ کلاس `scrollbar-none` اسکرول‌بار را مخفی می‌کند (اسکرول با چرخ/لمس باقی می‌ماند).
- **فلش تکراری در `Select`:** فلش پیش‌فرض مرورگر با `appearance: none` (به‌همراه vendor prefixes) روی `.field .neu-concave select` حذف شد تا فقط آیکون سفارشی `chevronDown` نمایش داده شود.
- **یادداشت زمینه (`FrontmatterEditor`):** متن راهنمای زیر فیلد (`hint`) حذف شد تا UI تمیزتر و کم‌ازدحام‌تر باشد.
- **برچسب‌ها (`FrontmatterEditor`):** به‌جای Input متنی با ویرگول، `TagChipInput` با chipهای `badge soft-*`؛ caption راهنما («با ویرگول جدا کنید…») حذف شد؛ قرارداد ذخیره `tags: string[]` بدون تغییر.
- **declutter مهلت/برآورد (`FrontmatterEditor`):** زیر «مهلت انجام» فقط تاریخ میلادی خام (`YYYY-MM-DD`) می‌ماند — بدون پیشوند «میلادی ذخیره‌شده» و بدون خط شمسی؛ زیر «برآورد زمان» هیچ caption تکراری (`X دقیقه`) نیست.
- **فاصله بالایی بلوک ناوبری سایدبار:** در `SidebarPanel` مقدار `pt` کانتینر آیتم‌ها از `pt-1` به `pt-2` تغییر کرد (در حالت باز و جمع) تا لیست کمی پایین‌تر بنشیند.
- **RTL مدت‌زمان در Insights:** کلاس `.num` از نمایش‌های `formatDurationFa` در «توزیع» و «پرکارترین تسک‌ها» حذف شد تا ترتیب «۴ دقیقه» در متن فارسی به‌هم نریزد.
- **KPI روزهای پیاپی در Insights:** کامپوننت `Kpi` پراپ `numeric` گرفت (پیش‌فرض `true`) و برای `روزهای پیاپی` مقدار `numeric={false}` تنظیم شد تا عبارت «۲ روز» با ترتیب درست RTL نمایش داده شود.
- **Bidi تاریخ شمسی در تاریخچه (2026-07-10):** `.num` از `formatDateTime` در `EventCard` / `LogEventModal` حذف شد تا روز در ابتدای RTL بماند (#18).
- **بج «آخرین» (2026-07-10):** timeline با sort نزولی timestamp به‌صورت newest-first؛ `isLatest={i === 0}` (#20، بعداً به‌جای `reverse` خام).
- **کارت تاریخچه (2026-07-10):** خلاصه بدون URL؛ متا نسبی؛ مودال جزئیات + ویرایش؛ عنوان `work:` non-greedy (#26). بازیابی `work:` شکسته از newline در Textarea (#29).
- **زمان تمرکز روزانه خالی (#21, 2026-07-10):** `DailyBars`/`HourHistogram` با stretch + fill مطلق؛ `computeSessions` sort زمانی؛ آمار فقط open session برای `is_current`؛ `appendToLog` در انتهای `## Log`؛ `skip_log` هم `focus: stopped | ""` می‌نویسد. UX روزانه: برچسب‌های محور (max چپ، ۰ راست) در یک ردیف بالای نمودار (2026-07-10، قبلاً ستون کنار نمودار بود)؛ hover = تاریخ + مدت + تا ۵ تسک/پروژه (`perDay[].contributors`). **محور روز = ماه شمسی جاری (2026-07-10):** `DailyBars` به‌جای بازهٔ خام، برای هر روزِ ماه شمسی جاری یک ستون می‌سازد (`currentJalaliMonthDays()` در `client/src/lib/format.js` با `Intl` تقویم persian؛ خروجی: `{date: کلید میلادی YYYY-MM-DD, day: شمارهٔ روز شمسی, isToday, isFuture}`) و با `Map` روی `perDay` (کلید میلادی سرور) join می‌کند — ذخیره/API میلادی می‌ماند. شمارهٔ روز شمسی زیر هر ستون (امروز پررنگ آبی)؛ روزهای آینده و روزهای خارج از بازهٔ انتخابی (`outOfRange`، مثلاً حالت ۷روزه) با `opacity-40` کم‌رنگ. UX ساعات پربازده: برچسب هر ساعت ۰–۲۳ زیر ستون (`dir=ltr` برای محور زمان)؛ hover مشترک `ChartTooltip` با ساعت + مدت.
- **Multi-focus (2026-07-10):** تا ۴ تسک همزمان `is_current`؛ `PUT` با `path` additive؛ سقف → 400 فارسی؛ clear با `{ clear:true, path }`؛ بنر/Today لیست چندتایی؛ هر تسک جلسهٔ خودش را در Log نگه می‌دارد.
- **تاریخچه:** حذف «ویرایش دستی»؛ آیکون مداد + `EditLogEntryModal`؛ helpers در `shared/log.js` (`replaceLogLineAt`, `clearLogSectionContent`)؛ رفع stale UI با `setLogDraft(null)` بعد از clear focus.
- **Jalali due_date:** vendor در `client/public/vendor/persian-datepicker/` + `JalaliDatePicker.jsx`.
- **Today hero note:** `max-h-32 overflow-y-auto` روی `last_note`.
- **Tasks catalog:** `ProjectsView.jsx` — همه تسک‌ها، grid/list + شروع کار روی همان تسک؛ فیلتر وضعیت (chipهای `STATUS_OPTIONS` + «همه») و Select برچسب در هدر؛ فیلتر کلاینت‌ساید روی `status` / `tags`. TaskCard خط «ایجاد:» از `meta.created_at` (frontmatter) با `relativePastFa`؛ tooltip تاریخ مطلق شمسی.
- **Insights reset:** `POST /api/stats/reset` + `clearItemLog`؛ نمایش حداقل ۳ ردیف وقتی داده هست؛ دکمه ریست روی پروژه/تسک.
- **رنگ فولدر درخت پروژه:** بر اساس `depth` — root=`--accent-orange`، parent (depth1)=`--accent-purple`، child عمیق‌تر=`--accent-green` (کلاس‌های `tree-folder-icon--*`).
- **هدر Today:** دکمه‌های «پروژه» / «تسک» روبه‌روی عنوان «امروز» (ساخت ریشه / inbox مثل سایدبار).
- **تب تسک‌ها** (view id=`projects`): کاتالوگ همه تسک‌ها (نه پروژه) — کارت/لیست با root پروژه، عنوان، وضعیت، اولویت، مهلت، تاریخ ایجاد، یادداشت، شروع کار؛ کلیک → DetailPanel.
- **رنگ معنایی badge (2026-07-10):** `STATUS`/`PRIORITY`/`DUE_TONE_BADGE` در `constants.js`؛ variant جدید `soft-slate`؛ chipهای برچسب روی `TaskCard` پایین کارت با `TAG_BADGE_COLORS` (مشترک با `FrontmatterEditor`).
- **کانسیستنسی رنگ وضعیت (2026-07-10):** `statusBadge()`؛ نقطهٔ `LogTimeline` برای `status:` و chipهای from/to از `STATUS[].badge` (مقصد = `ev.to`)؛ CSS `.timeline-dot.soft-*` با `--badge-*-text`. قانون در `knowledge/ui/design-system.md` و قرارداد ۱۸.
- **ترتیب from→to در تاریخچه (#27, 2026-07-10):** ردیف chip بدون `dir="ltr"` (RTL طبیعی): مقصد چپ + `arrowLeft`؛ نقطه با `statusBadge(ev.to)`. `dir="ltr"`+`arrowLeft` فلش را به مبدأ می‌چسباند و با رنگ مقصد تناقض می‌سازد.
- **فرم / Select (#23 REVERTED, #24 FIXED, #28 FIXED, 2026-07-10):** opaque روی select چاه neu را خراب کرد (#23). `appearance: none` برای فلش سفارشی (#24). پاپ‌آپ dark: `color-scheme: inherit` + `option { background: var(--bg); color: var(--text-dark) }` بدون opaque روی خود select (#28).
- **Placeholder فرم‌ها (2026-07-10):** همه `input`/`textarea` با `::placeholder` سراسری در `neu-components.css` — `color-mix(... var(--text-faint) 80%, transparent)` تا ~۲۰٪ کمرنگ‌تر از `--text-faint` باشند و فرم شلوغ به‌نظر نرسد.

**تأیید:** `npm test` (۱۹ تست پاس).

**باقی‌مانده‌ی نقشه‌راه:** D2/D3، E. جزئیات: `development-roadmap.md`.

### تصمیمات ثبت‌شده در session ۹ (۲۰۲۶-۰۷-۰۷): تعادل بصری ProjectTree

- **`.tree-row`:** `min-height` از `64px` به `46px`؛ `gap` از `6px` به `5px`؛ `font-size` از `0.83rem` به `0.85rem`؛ نشانگر انتخاب `top/bottom` از `8px` به `6px`.
- **`.tree-icon-btn`:** از `24×24px` به `28×28px`؛ `font-size` از `0.72rem` به `0.8rem`.
- **آیکون‌های `TreeNode`:** chevron `12→16`، نوع نود (inbox/folder/fileText) `14→18`، اکشن‌ها (folderPlus/plus/pencil/trash) `12→16`، star `12→14`؛ spacer تسک `w-6→w-7`.
- **`.btn-dashed.btn-sm`:** پدینگ از `14px 14px` به `10px 12px`؛ آیکون‌های دکمه‌های ریشه `14→18`.
- **`TreeNode` indent:** از `depth × 32 + 16` به `depth × 24 + 12`.
- **`ProjectTree` wrapper:** از `px-2 py-1` به `px-1.5 py-0.5`؛ هدر دکمه‌ها `mb-2 px-1` → `mb-1.5 px-0.5`.
- **`.tree-status-badge`:** badge وضعیت در ردیف درخت — پدینگ/فونت کوچک‌تر از badge سراسری برای هماهنگی با ردیف فشرده‌تر؛ با container query روی `.tree-row` در عرض ≤۲۸۰px فقط نقطه رنگی (متن در `.badge-label` مخفی؛ tooltip از `title`).
- **`TreeNode` title tooltip:** دکمهٔ عنوان ردیف (غیر از حالت rename) `title={label}` دارد تا نام کامل فولدر/تسک با hover دیده شود وقتی `truncate` متن را می‌برد.
- **`.side-nav-item`:** بدون تغییر (خارج از محدودهٔ درخواست کاربر).
