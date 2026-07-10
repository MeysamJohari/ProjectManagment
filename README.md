# Personal PM (ProjectManagment)

ابزار **مدیریت پروژهٔ شخصی** با رویکرد local-first. داده‌ها به‌صورت فایل‌های Markdown با YAML frontmatter روی دیسک ذخیره می‌شوند؛ رابط کاربری فارسی و راست‌به‌چپ (RTL) است.

- **سرور:** Node.js + Express  
- **کلاینت:** React + Vite + Tailwind + Zustand  
- **داده:** پوشهٔ `data/` با گیت محلی جداگانه برای پشتیبان‌گیری خودکار  

---

## پیش‌نیازها

- [Node.js](https://nodejs.org/) نسخهٔ **۱۸ یا بالاتر** (پیشنهاد: LTS)
- npm (همراه Node)
- Git (برای کلون و برای بکاپ داخل `data/`)

---

## نصب

از ریشهٔ پروژه:

```bash
git clone https://github.com/MeysamJohari/ProjectManagment.git
cd ProjectManagment

npm install
npm install --prefix server
npm install --prefix client
```

### تنظیم محیط (اختیاری برای توسعهٔ محلی)

```bash
cp .env.example .env
```

مقادیر مهم در `.env`:

| متغیر | پیش‌فرض | توضیح |
|--------|---------|--------|
| `DATA_DIR` | `./data` | مسیر ذخیرهٔ فایل‌های Markdown |
| `PORT` | `4001` | پورت API |
| `API_TOKEN` | — | توکن Bearer برای API |
| `ENFORCE_AUTH` | `false` | اگر `true` باشد، بدون توکن معتبر درخواست رد می‌شود |
| `VITE_API_URL` | `http://localhost:4001` | آدرس API برای کلاینت |
| `VITE_API_TOKEN` | — | همان توکن برای هدر Authorization کلاینت |
| `CLIENT_ORIGIN` | `http://localhost:5173` | مبدأ مجاز CORS |

در حالت توسعه معمولاً `ENFORCE_AUTH=false` کافی است. قبل از دسترسی از شبکه، توکن را عوض کنید و `ENFORCE_AUTH=true` بگذارید.

---

## اجرا (توسعه)

از ریشهٔ پروژه:

```bash
npm run dev
```

این دستور هم‌زمان سرور و کلاینت را بالا می‌آورد:

| سرویس | آدرس |
|--------|------|
| رابط کاربری | http://localhost:5173 |
| API | http://localhost:4001 |

در حالت dev، Vite مسیر `/api` را به سرور پروکسی می‌کند.

اجرای جداگانه:

```bash
npm run dev --prefix server   # فقط API
npm run dev --prefix client   # فقط UI
```

### تست‌ها

```bash
npm test
```

---

## ساخت و اجرا (production-ish)

```bash
npm run build                 # خروجی کلاینت در client/dist
npm run start                 # فقط API روی PORT
```

سرور به‌صورت پیش‌فرض فایل‌های استاتیک کلاینت را سرو نمی‌کند. برای استفادهٔ روزمره:

1. API را با `npm run start` اجرا کنید، و  
2. خروجی `client/dist` را با یک وب‌سرور استاتیک سرو کنید، یا در توسعه از `npm run preview --prefix client` استفاده کنید و `VITE_API_URL` را به API واقعی اشاره دهید.

---

## ساختار پروژه

```
ProjectManagment/
├── client/          # React UI
├── server/          # Express API
├── shared/          # منطق مشترک (لاگ، مدت تمرکز، سقف فوکوس)
├── data/            # داده‌های کاربر (در .gitignore؛ گیت جداگانه)
├── knowledge/       # مستندات دانش پروژه برای عامل‌ها
├── .env.example
└── package.json     # اسکریپت‌های ریشه (dev / build / test)
```

پوشهٔ `data/` بخشی از ریپوی کد نیست. سرور در استارت آن را می‌سازد، `_inbox` را آماده می‌کند، در صورت خالی بودن چند تسک نمونه seed می‌کند، و یک ریپوی git محلی داخل `data/` برای بکاپ تغییرات نگه می‌دارد.

---

## قابلیت‌های اصلی

### نماها

| نما | توضیح |
|-----|--------|
| **امروز** | تمرکزهای جاری، سررسید گذشته، امروز، و نزدیک |
| **تسک‌ها** | کاتالوگ همهٔ تسک‌ها (شبکه / لیست) |
| **برد** | ستون‌های وضعیت (Kanban) |
| **بینش** | آمار تمرکز، کار روزانه، پروژه، برچسب، ساعات پربازده |

### تمرکز (Focus)

- تا **۴ تسک** هم‌زمان می‌توانند «در حال کار» باشند.
- شروع تمرکز روی یک تسک، بقیه را قطع نمی‌کند.
- پایان تمرکز: ثبت یادداشت توقف، یا بستن بدون ثبت (`skip_log`).
- بنر بالای صفحه لیست تمرکزهای فعال را نشان می‌دهد.

### تسک و پروژه

- درخت پروژه‌ها در سایدبار (درگ‌اند‌دراپ برای جابه‌جایی / ترتیب)
- ساخت پروژه و تسک از سایدبار یا نمای امروز
- فیلدها: وضعیت، اولویت، مهلت (تقویم شمسی در UI)، برچسب، تخمین، یادداشت زمینه
- تاریخچهٔ کار در بخش `## Log` هر فایل Markdown
- پالت فرمان: `Ctrl+K`

### تم

- پیش‌فرض روشن؛ سوییچ تاریک/روشن در نوار بالا  
- ترجیح در `localStorage` با کلید `pm-theme`

---

## مدل داده (خلاصه)

هر آیتم یک فایل `.md` است:

```yaml
---
title: "عنوان"
type: task          # یا project
status: active      # active | paused | done | backlog
priority: normal    # today | high | normal | low
is_current: false
due_date: "2026-07-15"   # میلادی YYYY-MM-DD؛ در UI شمسی
tags: []
estimate_minutes: 60
created_at: "ISO"
updated_at: "ISO"
last_note: "..."
---

## Checklist
- [ ] مورد

## Log
- 2026-07-10T12:00:00.000Z | focus: started
```

قوانین مهم:

- تغییر `is_current` فقط از مسیر API تمرکز (`PUT /api/current`)
- بخش `## Log` برای رویدادهای جدید append-only است؛ ویرایش عنوان/توضیح از UI مجاز است
- حذف تسک/پروژه **دائمی** است
- seed نمونه فقط یک‌بار (`data/.seed-done`)

---

## عیب‌یابی سریع

**پورت 4001 اشغال است**

```text
Windows: netstat -ano | findstr :4001
         taskkill /PID <pid> /F
```

یا `PORT` را در `.env` عوض کنید.

**کلاینت به API وصل نمی‌شود**

- مطمئن شوید `npm run dev` هر دو سرویس را بالا آورده
- `VITE_API_URL` و پورت سرور یکی باشند

**داده‌ها کجا هستند؟**

- مسیر پیش‌فرض: `./data` نسبت به ریشهٔ پروژه  
- لاگ استارت سرور مقدار `DATA_DIR` را چاپ می‌کند

**احراز هویت 401**

- اگر `ENFORCE_AUTH=true` است، `API_TOKEN` و `VITE_API_TOKEN` باید یکسان باشند

---

## اسکریپت‌های npm (ریشه)

| دستور | کار |
|--------|-----|
| `npm run dev` | سرور + کلاینت با هم |
| `npm run build` | بیلد کلاینت |
| `npm run start` | اجرای API |
| `npm test` | تست‌های `shared/` |

---

## مجوز و حریم خصوصی

این پروژه برای استفادهٔ شخصی روی ماشین خودتان طراحی شده است. فایل‌های داخل `data/` حاوی اطلاعات شماست؛ آن‌ها را به ریپوی عمومی کامیت نکنید و توکن‌های `.env` را منتشر نکنید.
