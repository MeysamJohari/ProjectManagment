# PM UI Kit — سیستم طراحی مدیریت پروژه
## نسخه ۲.۰ (Neumorphic / RTL)

> **فلسفه:** نرمی بصری Neumorphism + وضوح Metabase  
> **زبان:** فارسی، راست‌به‌چپ (RTL)  
> **رنگ برند:** Navy `#2d3648` (هدر) + پاستل ملایم  
> **تم:** Light + Dark (پیش‌فرض Light)  
> **Stack هدف:** React + Vite + Tailwind CSS v4  
> **منبع اصلی:** Neumorphic Dashboard UI skill — `~/.agents/skills/neumorphic-dashboard-ui/`

---

## ۱. اصول طراحی

| اصل | توضیح |
|-----|--------|
| **داده‌محور** | هر صفحه یک سوال مشخص را جواب می‌دهد (امروز چه کارهایی دارم؟ وضعیت پروژه‌ها چطور است؟) |
| **نرمی بصری** | عمق از طریق سایه دوگانه (light top-left + dark bottom-right) — بدون حاشیه تخت |
| **سلسله‌مراتب واضح** | عنوان > وضعیت > یادداشت؛ اعداد بزرگ برای متریک |
| **قابل اسکن** | Badge رنگی، آیکون یکدست، فاصله‌گذاری منظم |
| **فارسی‌محور** | RTL پیش‌فرض، فونت بهینه فارسی، اعداد و تاریخ قابل تنظیم |
| **تم دوگانه** | Light + Dark — تغییر از طریق `data-theme` + `localStorage` |

### قوانین طلایی
1. هر سطح از `var(--bg)` استفاده می‌کند؛ عمق فقط از `box-shadow`
2. سایه دوگانه برای `neu-convex` (برآمدگی) و `inset` برای `neu-concave` (فرورفتگی)
3. شعاع ۱۴px برای کارت؛ `full` برای search و badge
4. رنگ navy فقط برای هدر/عنوان — بقیه semantic با پاستل ملایم
5. انیمیشن ≤ ۲۰۰ms
6. هرگز از حاشیه تخت یا پس‌زمینه سفید روی سطوح neumorphic استفاده نکن

---

## ۲. RTL و فارسی‌سازی

### ۲.۱ تنظیمات پایه HTML

```html
<html lang="fa" dir="rtl" data-theme="light">
```

### ۲.۲ قوانین Layout در RTL

| عنصر | جهت |
|------|-----|
| Sidebar | **سمت راست** صفحه |
| Border سایدبار | حاشیه ندارد — فقط سایه |
| آیکون جستجو | سمت **راست** input |
| Chevron درخت | باز شدن به سمت چپ |
| Selected tree row | `border-r-2` با رنگ status متناظر |
| Toast | گوشه **بالا-چپ** |
| Modal actions | دکمه اصلی سمت **راست** |
| Timeline | خط عمودی سمت **راست** (`border-r-2`) |

### ۲.۳ تایپوگرافی فارسی

```css
:root {
  --font-sans: "Vazirmatn", "Tahoma", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", monospace;
}
```

**فونت اصلی:** [Vazirmatn](https://github.com/rastikerdar/vazirmatn) — خوانایی عالی در UI فارسی، وزن‌های متنوع، مناسب دسکتاپ.
**فونت اعداد:** JetBrains Mono — برای اعداد و تاریخ‌ها (کلاس `.num`).

```html
<link href="https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
```

| Token | Size | Weight | Usage |
|-------|------|--------|-------|
| `display` | 28px | 700 | عنوان صفحه («امروز»، «پروژه‌ها») |
| `title-lg` | 20px | 600 | عنوان پنل جزئیات |
| `title` | 16px | 600 | عنوان کارت تسک |
| `body` | 14px | 400 | متن اصلی |
| `body-sm` | 13px | 400 | توضیحات، last_note |
| `label` | 12px | 500 | برچسب فرم |
| `caption` | 11px | 500 | زمان، مسیر فایل |
| `metric` | 32px | 700 | اعداد داشبورد |
| `metric-sm` | 24px | 700 | آمار کوچک |

**نکات فارسی:**
- `letter-spacing: normal` — از فاصله حروف لاتین استفاده نکن
- `line-height` حداقل ۱.۵ برای پاراگراف فارسی
- عناوین انگلیسی در مسیر فایل: `font-mono` + `dir="ltr"` داخل span
- اعداد: با `dir="ltr"` و کلاس `.num` برای JetBrains Mono

```css
.num {
  direction: ltr;
  unicode-bidi: isolate;
  font-family: var(--font-mono);
}
```

---

## ۳. Design Tokens

> **منبع اصلی:** Neumorphic Dashboard UI — `tokens.md` و `neu-tokens.css`

### ۳.۱ توکن‌های Neumorphic (Light + Dark)

```css
:root {
  /* ── Surfaces (مشترک با neumorphic) ── */
  --bg: #f1f3f6;
  --bg-dark: #2d3648;
  --text-dark: #2d3648;
  --text-muted: #6b7c93;
  --text-faint: #9aa5b5;

  /* ── Neumorphic Shadows ── */
  --shadow-neu-convex: 8px 8px 16px #d1d9e6, -8px -8px 16px #ffffff;
  --shadow-neu-concave: inset 8px 8px 16px #d1d9e6, inset -8px -8px 16px #ffffff;
  --shadow-neu-flat: 4px 4px 8px #d1d9e6, -4px -4px 8px #ffffff;
  --shadow-neu-btn: 4px 4px 8px #d1d9e6, -4px -4px 8px #ffffff;

  /* ── Radius ── */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 20px;
  --radius-full: 9999px;
}

[data-theme="dark"] {
  --bg: #2d3648;
  --text-dark: #f1f3f6;
  --text-muted: #a0aec0;
  --text-faint: #718096;
  --shadow-neu-convex: 8px 8px 16px #1e2533, -8px -8px 16px #384358;
  --shadow-neu-concave: inset 8px 8px 16px #1e2533, inset -8px -8px 16px #384358;
  --shadow-neu-flat: 4px 4px 8px #1e2533, -4px -4px 8px #384358;
  --shadow-neu-btn: 4px 4px 8px #1e2533, -4px -4px 8px #384358;
}
```

### ۳.۲ رنگ‌های Semantic (پروژه)

```css
:root {
  /* ── وضعیت تسک (با badge soft-*) ── */
  --badge-green: #22c55e;
  --badge-blue: #3b82f6;
  --badge-orange: #f97316;
  --badge-red: #ef4444;
  --badge-purple: #8b5cf6;
  --badge-slate: #64748b;

  /* ── اولویت ── */
  --priority-today: #ef4444;
  --priority-high: #f97316;
  --priority-normal: #64748b;
  --priority-low: #94a3b8;

  /* ── نمودار (پالت pastel) ── */
  --chart-1: #3b82f6;  /* آبی */
  --chart-2: #22c55e;  /* سبز */
  --chart-3: #f97316;  /* نارنجی */
  --chart-4: #ef4444;  /* قرمز */
  --chart-5: #8b5cf6;  /* بنفش */

  /* ── گرادیان اصلی ── */
  --gradient-blue: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  --gradient-orange: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
}
```

### ۳.۳ Tailwind Config (به‌روزرسانی شده)

> **توجه:** توکن‌های neumorphic از طریق `neu-tokens.css` و `@theme` تعریف می‌شوند. این بخش فقط توکن‌های پروژه را نشان می‌دهد.

```js
// در client/src/styles/neu-tokens.css با Tailwind v4
@theme {
  --color-neu-bg: var(--bg);
  --color-neu-text: var(--text-dark);
  --color-neu-muted: var(--text-muted);
  --shadow-neu-convex: var(--shadow-neu-convex);
  --shadow-neu-concave: var(--shadow-neu-concave);
  --shadow-neu-flat: var(--shadow-neu-flat);
  --shadow-neu-btn: var(--shadow-neu-btn);
  --radius-neu-sm: var(--radius-sm);
  --radius-neu-md: var(--radius-md);
  --radius-neu-lg: var(--radius-lg);
  --radius-neu-xl: var(--radius-xl);
}
```

---

## ۴. Layout

### ۴.۱ App Shell (RTL)

```
┌─────────────────────────────────────────────────────────────┐
│  [آواتار] سلام، میثم          [..............جستجو]  [تنظیمات تم] │  neu-convex navbar
├──────────────────────────────────────────────────┬──────────┤
│                                                  │          │
│  محتوای اصلی / پنل جزئیات                        │ Sidebar  │
│  (p-5 sm:p-6)                                   │ 21vw     │
│                                                  │          │
│  ┌─────────────┐  ┌─────────────────────────┐   │ neu-convex│
│  │ کارت امروز  │  │ ویرایشگر / جزئیات       │   │ ناوبری   │
│  └─────────────┘  └─────────────────────────┘   │ درخت     │
│                                                  │ پروژه    │
└──────────────────────────────────────────────────┴──────────┘
```

**نکات neumorphic:**
- Navbar و Sidebar از `neu-convex` استفاده می‌کنند
- محتوای اصلی `p-5 sm:p-6` تا سایه‌های neumorphic بریده نشوند
- اسکرول‌بار مخفی (`scrollbar-none`) با حفظ scroll

### ۴.۲ Breakpoints

| Name | Width | رفتار |
|------|-------|-------|
| `sm` | ≥640px | تغییر padding |
| `md` | ≥768px | دو ستونه |
| `lg` | ≥1024px | layout کامل |
| `xl` | ≥1280px | محدودیت عرض محتوا |

### ۴.۳ Grid صفحات

| صفحه | Grid |
|------|------|
| امروز | `grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4` |
| داشبورد | `grid-cols-1 lg:grid-cols-12 gap-4` |
| پروژه‌ها | سایدبار ثابت + پنل انعطاف‌پذیر |

### ۴.۴ سایدبار

- **دسکتاپ:** `21vw` عرض، `neu-convex`
- **موبایل:** `80vw` از سمت راست، drawer با backdrop
- **حالت collapse:** 72px فقط آیکون‌ها
- **ذخیره وضعیت:** `pm-sidebar-collapsed` در `localStorage`

---

## ۵. کامپوننت‌ها

> **منبع اصلی:** Neumorphic Dashboard UI — `components.md` و `primitives.md`

### ۵.۱ Sidebar (ناوبری راست)

```
┌─────────────────────┐
│  ◆ مدیریت پروژه     │  ← neu-flat logo
├─────────────────────┤
│  فضای کار           │  ← section label
│    ○ امروز          │  ← active: neu-concave
│    ○ پروژه‌ها       │
│    ○ جستجو          │
├─────────────────────┤
│  درخت پروژه         │
│    ▼ آلفا           │
│      • صفحه ورود    │
│      • ریفکتور API  │
├─────────────────────┤
│  ⚙ تنظیمات          │
└─────────────────────┘
```

**وضعیت‌ها:**
- پیش‌فرض: `neu-btn side-nav-item` — بدون حاشیه
- Hover: `hover:shadow-neu-flat`
- Active: `neu-concave is-active`
- Badge: دایره نارنجی/قرمز با عدد

**ساختار کد:**
```jsx
<nav className="neu-convex sidebar">
  <div className="neu-flat nav-logo"><Icon name="cube" /></div>
  <button className="neu-btn side-nav-item is-active">امروز</button>
  <button className="neu-btn side-nav-item">پروژه‌ها</button>
  {/* درخت پروژه */}
</nav>
```

### ۵.۲ TopBar

```jsx
<header className="neu-convex navbar">
  <div className="neu-concave nav-search">
    <Icon name="search" />
    <input placeholder="جستجوی تسک‌ها..." />
  </div>
  <button className="neu-btn theme-toggle">
    <Icon name="moon" className="theme-icon-dark" />
    <Icon name="sun" className="theme-icon-light" />
  </button>
</header>
```

### ۵.۳ Button

| Variant | کاربرد | استایل |
|---------|--------|--------|
| **اصلی** | ذخیره، ایجاد | `btn btn-primary` (گرادیان آبی) |
| **ثانویه** | انصراف | `btn btn-outline` (neu-shadow) |
| **شبح** | آیکون | `neu-btn` |
| **خطر** | حذف | `btn btn-outline btn-danger` |
| **خط‌چین** | + تسک جدید | `btn btn-dashed btn-sm` |

**اندازه:** `sm` h-8 | `md` h-9 | `lg` h-10  
**متن نمونه:** «ذخیره»، «انصراف»، «حذف تسک»، «+ تسک جدید»

**نکات neumorphic:**
- دکمه‌ها از `neu-btn` برای حالت interactive استفاده می‌کنند
- حالت `:active` از `inset shadow` استفاده می‌کند
- بدون `transform: scale` یا bounce animation

### ۵.۴ Badge و Tag

**وضعیت تسک:**

| Status | فارسی | کلاس |
|--------|-------|------|
| active | فعال | `soft-green` |
| paused | متوقف | `soft-orange` |
| done | انجام‌شده | `soft-purple` |
| backlog | بک‌لاگ | `soft-slate` |

**اولویت:**

| Priority | فارسی | کلاس |
|----------|-------|------|
| today | امروز | `soft-red` |
| high | بالا | `soft-red` |
| normal | عادی | `soft-orange` |
| low | پایین | `soft-slate` |

```jsx
<span className="badge soft-green">
  <Icon name="circle" size={8} />
  <span className="badge-label">فعال</span>
</span>
```

**نکات:**
- از `badge soft-*` به جای رنگ‌های سفارشی استفاده کن
- رنگ‌ها از `--badge-*-text` token می‌آیند
- Dot indicator با `badge-dot` کلاس

### ۵.۵ Card

#### کارت متریک (stat-card)
```
┌────────────────────────┐
│ [آیکون]  تسک‌های فعال  │
│          ۳             │
│  ↑ ۱ نسبت به دیروز    │
└────────────────────────┘
```

**کلاس:** `neu-convex stat-card`  
**آیکون:** `stat-icon` (neu-flat, 40×40, flex-center)

#### کارت تسک
```
┌──────────────────────────────┐
│ [فعال] [امروز]               │
│ رفع باگ صفحه ورود            │
│ آلفا/صفحه-ورود.md            │
│ «منتظر بررسی طراحی»          │
└──────────────────────────────┘
```

**کلاس:** `neu-convex cursor-grab p-3`

#### کارت پنل (modal-shell)
- کانتینر: `neu-convex modal-shell`
- هدر: `border-b px-5 py-3`
- بدنه: `p-5`

### ۵.۶ Form Controls

```
input/select: neu-concave wrapper + transparent input
textarea: neu-concave + min-h-[80px] px-3 py-2
AutoResizeTextarea (last_note): resize-none overflow-hidden — ارتفاع با scrollHeight
focus: ring-2 ring-blue-500/20
label: text-label text-secondary mb-1.5
```

**متن‌های placeholder نمونه:**
- «عنوان تسک را وارد کنید»
- «یادداشت توقف (حداقل ۱۰ کاراکتر)»
- «جستجو...»

**Select وضعیت:** فعال | متوقف | انجام‌شده | بک‌لاگ  
**Select اولویت:** امروز | بالا | عادی | پایین

**نکات neumorphic:**
- Input داخل `neu-concave` با `background: transparent`
- Select با `appearance: none` و chevron سفارشی
- هرگز `background: var(--bg)` روی input نگذار

### ۵.۷ Tree (درخت پروژه)

- تورفتگی: `depth × 24 + 12px` (inline-start)
- ارتفاع ردیف: `min-height: 46px`
- انتخاب: `neu-concave` + `border-r-2` با رنگ status
- دکمه +: در سمت چپ ردیف (ابتدای LTR در RTL)
- آیکون فولدر: ریشه نارنجی، میانی بنفش، تو در تو سبز

**Drag-and-drop:**
  - تسک‌ها و فولدرهای پروژه `draggable` (inbox نه)
  - Drop تسک روی فولدر → انتقال (`POST /api/move`)
  - Drop فولدر روی فولدر هم‌سطح → تغییر ترتیب (`POST /api/reorder`)
  - حالت drag-over: `ring-2 ring-blue-500/30`
  - `_inbox` همیشه اول؛ قابل جابجایی نیست

**Badge وضعیت در درخت:**
- عرض کافی: متن کامل
- عرض کم (`@container tree-row max-width: 280px`): فقط دایره رنگی
- `title` و `aria-label` همیشه متن کامل

### ۵.۷.۱ Markdown Editor (بدنه تسک)

- کتابخانه: `@uiw/react-md-editor` + `@uiw/react-markdown-preview/markdown.css`
- wrapper: `.pm-markdown-editor`
- حالت: preview زنده (`preview="live"`)، RTL، ارتفاع ~420px
- تایپوگرافی فارسی: Vazirmatn، line-height 2، فاصله paragraph/list/blockquote
- بخش `## Log` در ادیتور نمایش داده نمی‌شود (server-managed)

### ۵.۸ Timeline (لاگ)

```
                    ● ۱۴:۳۰ — ۱۴۰۴/۰۴/۰۱
                    │  فعال ← متوقف
                    │  «منتظر بررسی طراحی»
                    │
                    ● ۰۹:۰۰ — ۱۴۰۴/۰۴/۰۲
                       بک‌لاگ ← فعال
```

- خط: `border-r-2` با رنگ `var(--text-faint)` (سمت راست)
- نقطه: رنگ status متناظر (از `statusBadge(ev.to)`)
- فلش وضعیت: `←` در RTL (قدیم ← جدید)
- کارت‌ها: `neu-convex` با `min-width: 0` و `overflow: hidden`

### ۵.۹ Modal

**کلاس:** `neu-convex modal-shell`

**مثال: مودال توقف تسک**
- عنوان: «قبل از توقف، یادداشت بنویسید»
- توضیح: `text-secondary`
- Textarea اجباری ( داخل `neu-concave` )
- دکمه‌ها: «انصراف» (ثانویه) | «توقف تسک» (اصلی، غیرفعال تا پر شدن)

### ۵.۱۰ Toast

- موقعیت: بالا-چپ
- انواع: موفق | هشدار | خطا | اطلاعات
- نمونه: «تسک دیگری فعال است: [عنوان]»
- استایل: `neu-convex` با آیکون status

### ۵.۱۱ Empty State

```
        [آیکون بزرگ]
        تسک فعالی ندارید
        از درخت پروژه یک تسک باز کنید یا تسک جدید بسازید.
        [+ تسک جدید]
```

### ۵.۱۲ Loading

- Skeleton: `animate-pulse neu-flat rounded-neu-md`
- Spinner: حلقه آبی ۲۰px
- Tree skeleton: ۵ خط با تورفتگی متفاوت

---

## ۶. نمودارها و آنالیتیکس (Charts)

> **منبع اصلی:** Neumorphic Dashboard UI — `charts-tables.md`  
> الهام: Quotient + سادگی Metabase — داده واضح، رنگ‌های pastel، بدون شلوغی

### ۶.۱ پالت نمودار

| Index | رنگ | کاربرد نمونه |
|-------|-----|--------------|
| 1 | `#3b82f6` | سری اصلی / آبی |
| 2 | `#22c55e` | سری دوم / سبز |
| 3 | `#f97316` | سری سوم / نارنجی |
| 4 | `#ef4444` | هشدار / قرمز |
| 5 | `#8b5cf6` | سری مکمل / بنفش |

**قانون:** حداکثر ۵ سری در یک نمودار؛ بیشتر → جدول

### ۶.۲ کارت متریک (stat-card)

```
┌─────────────────────────────┐
│  [🔵]   کل تسک‌ها            │
│         ۴۸                   │
│  ▲ ۵٪  نسبت به هفته قبل      │  ← رنگ نارنجی/سبز
└─────────────────────────────┘
```

| بخش | استایل |
|-----|--------|
| کانتینر | `neu-convex stat-card p-5` |
| آیکون | `stat-icon neu-flat` (40×40, flex-center) |
| برچسب | `text-label text-secondary` |
| عدد | `text-metric text-primary` |
| روند مثبت | `text-green-500` + ▲ |
| روند منفی | `text-red-500` + ▼ |

**متریک‌های پیشنهادی PM:**
- تسک‌های فعال
- انجام‌شده این هفته
- متوقف‌شده
- تسک‌های اولویت امروز

### ۶.۳ نمودار خطی (LineChart)

```
┌─────────────────────────────────────────┐
│  تسک‌های تکمیل‌شده         [۷ روز ▾]  │
│                                         │
│     ╭──╮                                │
│    ╱    ╲      ╭───                      │
│   ╱      ╲────╱                         │
│  ─────────────────────────────────      │
│  ش  ی  د  س  چ  پ  ج                    │
└─────────────────────────────────────────┘
```

| Token | مقدار |
|-------|-------|
| ارتفاع | 240px (sm) / 320px (lg) |
| خط | `stroke-width: 2.5`, `tension: 0.4` (منحنی نرم) |
| رنگ خط | گرادیان `#509EE3 → #7C6BF0 → #F472B6` |
| ناحیه زیر خط | `fill: brand/15%` |
| Grid | افقی فقط، `stroke: #E2E8F0`, بدون خط عمودی |
| محور | `text-caption text-tertiary` |
| Tooltip | `bg-[#2E3A4A] text-white rounded-pm-md px-3 py-2 text-body-sm` |

**کتابخانه پیشنهادی:** Chart.js یا Recharts

### ۶.۴ نمودار دونات (DonutChart)

```
┌─────────────────────────┐
│      ╭───────╮          │
│     │  وضعیت │         │
│     │  تسک‌ها  │         │
│      ╰───────╯          │
│  ● فعال  ● متوقف        │
│  ● انجام‌شده ● بک‌لاگ   │
└─────────────────────────┘
```

| Token | مقدار |
|-------|-------|
| اندازه | 180px |
| ضخامت | 28px |
| مرکز | عنوان `text-label` + عدد کل `text-metric-sm` |
| رنگ‌ها | status colors (سبز، کهربایی، خاکستری، نیلی) |
| Legend | افقی زیر نمودار، `text-caption` |

### ۶.۵ حلقه پیشرفت (ProgressRing)

```
    ╭────╮
   │ ۳۵٪ │   ← Feature Progress
    ╰────╯
```

| Token | مقدار |
|-------|-------|
| اندازه | 48px (لیست) / 64px (برجسته) |
| Track | `#EEF1F6`, stroke 4px |
| Progress | رنگ برند یا chart palette |
| متن مرکز | `text-caption font-medium` |
| انیمیشن | `stroke-dashoffset`, 600ms ease |

**کاربرد PM:** پیشرفت زیرپروژه، درصد تسک‌های انجام‌شده

### ۶.۶ نمودار میله‌ای (BarChart) — اختیاری

- میله‌های گرد (`borderRadius: 6`)
- فاصله بین میله‌ها: ۸px
- رنگ تک‌سری: `chart-1`؛ چندسری: palette کامل
- کاربرد: تسک‌های ایجادشده به تفکیک هفته

### ۶.۷ لیست + Progress (FeatureList)

```
┌──────────────────────────────────────────┐
│ [🟣]  طراحی UI          ╭───╮ ۴۰٪      │
│       صفحه ورود          ╰───╯          │
├──────────────────────────────────────────┤
│ [🔵]  API احراز هویت     ╭───╮ ۶۵٪      │
│       زیرپروژه بک‌اند      ╰───╯          │
└──────────────────────────────────────────┘
```

- ردیف: `flex items-center gap-4 py-3 border-b border-pm-border last:border-0`
- آیکون: مربع ۳۶px گرد، `bg-brand-subtle`
- عنوان: `text-title`
- زیرعنوان: `text-caption text-secondary`

### ۶.۸ تقویم (CalendarWidget)

```
┌─────────────────────────────────┐
│  تیر ۱۴۰۴              ‹  ›    │
│  ش  ی  د  س  چ  پ  ج           │
│        ۱  ۲  ۳  ۴  ۵  ۶        │
│  ۷  ۸ [۹] ۱۰ ۱۱ ۱۲ ۱۳          │
│     ┌──────┐                    │
│     │جلسه  │  ← tag صورتی       │
│     └──────┘                    │
└─────────────────────────────────┘
```

| عنصر | استایل |
|------|--------|
| کانتینر | `bg-surface rounded-pm-lg p-4` |
| روز جاری | `ring-2 ring-pm-brand rounded-pm-sm` |
| Tag رویداد | `rounded-full px-2 py-0.5 text-caption` + رنگ pastel |
| Tag نمونه | «روز آزاد» فیروزه‌ای، «ددلاین» صورتی، «جلسه» نارنجی |

**کاربرد PM:** due_date تسک‌های تکراری، یادآوری recurrence

### ۶.۹ چیدمان داشبورد (DashboardGrid)

```
┌────────┬────────┬────────┬────────┐
│ متریک  │ متریک  │ متریک  │ متریک  │  ← row 1: 4 col
├────────┴────────┼────────┴────────┤
│  نمودار خطی     │  دونات وضعیت    │  ← row 2: 8 + 4
├─────────────────┼─────────────────┤
│  تقویم          │  لیست پیشرفت   │  ← row 3: 5 + 7
└─────────────────┴─────────────────┘
```

```css
/* lg breakpoint */
.pm-dashboard-metrics { grid-column: span 3; }  /* 4 در ردیف */
.pm-dashboard-chart-main { grid-column: span 8; }
.pm-dashboard-chart-side { grid-column: span 4; }
.pm-dashboard-calendar { grid-column: span 5; }
.pm-dashboard-progress { grid-column: span 7; }
```

### ۶.۱۰ Chart Card (قاب مشترک همه نمودارها)

```jsx
<div className="neu-convex rounded-neu-lg">
  <div className="flex items-center justify-between border-b border-[var(--text-faint)]/20 px-5 py-3">
    <h3 className="text-title text-primary">تسک‌های تکمیل‌شده</h3>
    <select className="neu-concave text-body-sm text-secondary"> {/* بازه زمانی */} </select>
  </div>
  <div className="p-5">
    {/* chart */}
  </div>
</div>
```

### ۶.۱۱ حالت‌های داده

| حالت | نمایش |
|------|--------|
| Loading | skeleton مستطیل با ارتفاع نمودار |
| Empty | آیکون + «داده‌ای برای نمایش نیست» |
| Error | banner قرمز ملایم + «تلاش مجدد» |
| Single point | نقطه بزرگ‌تر، بدون خط |

---

## ۷. آیکون‌ها

**کتابخانه:** Font Awesome 6 — `fas` / `far` / `fab`  
**کامپوننت:** `client/src/components/ui/Icon.jsx`

| کاربرد | آیکون | برچسب فارسی |
|--------|-------|-------------|
| امروز | `fas fa-calendar-check` | امروز |
| پروژه‌ها | `fas fa-folder-tree` | پروژه‌ها |
| تسک | `far fa-file-alt` | تسک |
| پروژه | `fas fa-folder` | پروژه |
| جستجو | `fas fa-search` | جستجو |
| افزودن | `fas fa-plus` | افزودن |
| ذخیره | `fas fa-check` | ذخیره |
| حذف | `fas fa-trash` | حذف |
| تنظیمات | `fas fa-sliders-h` | تنظیمات |
| نمودار | `fas fa-chart-bar` | آمار |
| تقویم | `far fa-calendar` | تقویم |
| تم | `fas fa-moon` / `fas fa-sun` | تغییر تم |

**اندازه:** ۱۶ (inline) | ۱۸ (nav) | ۲۰ (button) | ۲۴ (empty)

**نکات:**
- همه آیکون‌ها از طریق `Icon` کامپوننت رندر می‌شوند
- `aria-hidden="true"` روی آیکون‌های تزئینی
- `aria-label` فارسی روی دکمه‌های آیکون‌دار

---

## ۸. الگوهای صفحه

### ۸.۱ صفحه امروز
1. عنوان «امروز» + شمارش
2. Hero card برای تسک فعال (اگر وجود دارد)
3. Grid کارت‌های بقیه
4. Empty state

### ۸.۲ صفحه داشبورد / آمار
1. ردیف ۴ کارت متریک
2. نمودار خطی + دونات
3. تقویم + لیست پیشرفت

### ۸.۳ صفحه پروژه‌ها
1. درخت راست + پنل جزئیات چپ
2. ویرایشگر frontmatter + markdown + timeline
3. نوار پایین: حذف | ذخیره

### ۸.۴ جستجو
1. Dropdown زیر search
2. عنوان + مسیر + خط تطبیق
3. ناوبری کیبورد

---

## ۹. دسترسی‌پذیری

> **منبع اصلی:** Neumorphic Dashboard UI — `accessibility.md`

- کنتراست متن: ≥ 4.5:1 (مخصوصاً در neumorphism که contrast پایین است)
- Focus: `ring-2 ring-blue-500 ring-offset-2`
- `aria-label` فارسی برای دکمه‌های آیکون‌دار
- نمودارها: `aria-label` + جدول داده پنهان برای screen reader
- `prefers-reduced-motion`: بدون انیمیشن نمودار
- Touch targets: حداقل 44×44px برای دکمه‌ها در موبایل
- Icon wells: همیشه `flex-center` برای تراز صحیح آیکون‌ها

---

## ۱۰. اسکرول‌بار

```css
/* اسکرول‌بار مخفی در محتوای اصلی */
.scrollbar-none::-webkit-scrollbar {
  display: none;
}
.scrollbar-none {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

/* اسکرول‌بار سفارشی در سایر بخش‌ها */
::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-thumb {
  background: var(--text-faint);
  border-radius: 10px;
}
```

---

## ۱۱. فهرست کامپوننت‌های پروژه

> **ساختار واقعی پروژه:**

```
client/src/
├── styles/
│   ├── neu-tokens.css          ← توکن‌های neumorphic
│   ├── neu-theme.css           ← تم light/dark
│   └── neu-components.css      ← کلاس‌های neumorphic
├── components/
│   ├── ui/
│   │   ├── Icon.jsx            ← کامپوننت Font Awesome
│   │   ├── Button.jsx
│   │   ├── Badge.jsx
│   │   ├── Card.jsx
│   │   ├── Input.jsx
│   │   ├── Modal.jsx
│   │   ├── Toast.jsx
│   │   ├── Feedback.jsx
│   │   ├── JalaliDatePicker.jsx
│   │   └── LiveClock.jsx
│   ├── layout/
│   │   ├── AppShell.jsx
│   │   ├── Sidebar.jsx
│   │   ├── TopBar.jsx
│   │   └── CurrentBanner.jsx
│   ├── Sidebar/
│   │   ├── ProjectTree.jsx
│   │   └── TreeNode.jsx
│   ├── Today/
│   │   ├── TodayView.jsx
│   │   └── PomodoroCard.jsx
│   ├── Detail/
│   │   ├── DetailPanel.jsx
│   │   ├── FrontmatterEditor.jsx
│   │   ├── LogTimeline.jsx
│   │   ├── LogEventModal.jsx
│   │   ├── AddLogEntryModal.jsx
│   │   ├── EditLogEntryModal.jsx
│   │   ├── EndFocusModal.jsx
│   │   ├── WorkEntryFields.jsx
│   │   ├── ChecklistEditor.jsx
│   │   └── CurrentFocusToggle.jsx
│   ├── Board/
│   │   └── BoardView.jsx
│   ├── Projects/
│   │   └── ProjectsView.jsx
│   ├── Insights/
│   │   └── InsightsView.jsx
│   └── CommandPalette/
│       └── CommandPalette.jsx
└── lib/
    ├── format.js               ← توابع تاریخ Jalali
    └── constants.js            ← STATUS, PRIORITY maps
```

---

## ۱۲. تصمیم‌های نهایی (ثبت‌شده)

| مورد | انتخاب |
|------|--------|
| زبان | فارسی RTL |
| فونت | Vazirmatn + JetBrains Mono |
| سیستم طراحی | Neumorphic Dashboard UI |
| تم | Light + Dark |
| آیکون‌ها | Font Awesome 6 |
| نمودارها | بله — بخش ۶ (neumorphic bars) |
| منبع اصلی | `~/.agents/skills/neumorphic-dashboard-ui/` |

---

**منابع مرتبط:**
- `knowledge/ui/design-system.md` — اصول و قوانین پروژه
- `neu-tokens.css` — توکن‌های neumorphic
- `neu-components.css` — کلاس‌های neumorphic

*PM UI Kit v2.0 — Neumorphic / RTL / Light+Dark*
