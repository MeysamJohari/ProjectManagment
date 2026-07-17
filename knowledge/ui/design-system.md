---

type: Design System

title: ProjectManagment UI Design System

description: Neumorphic Soft UI (Persian RTL) — canonical skill reference.

sensitivity: internal

status: active

tags: [project-management, ui, rtl, design-system, neumorphic]

resource: ~/.agents/skills/neumorphic-dashboard-ui/SKILL.md

timestamp: 2026-07-07T00:00:00+04:00

---



# Source Of Truth



Neumorphic Dashboard UI skill: `~/.agents/skills/neumorphic-dashboard-ui/`



# Principles



- Persian-first RTL interface (`lang="fa" dir="rtl"`).

- **Neumorphism / Soft UI** — single-tone background `#f1f3f6` (light); depth via dual `box-shadow` only (no flat borders on surfaces).

- Light + dark themes via `[data-theme="light|dark"]` on `<html>`; persisted in `localStorage` key `pm-theme`.

- Accent palette: navy `#2d3648` + muted pastels (green/blue/orange/red/purple).
- Gradients: `--gradient-blue` (primary CTA / daily bars); `--gradient-orange` (Insights `DistributionBars` fills — yellow-orange from `--accent-orange`). Distribution bar durations use `formatDurationFa(ms, { maxUnit: 'hours' })` (hours+minutes only, never days).
- Insights charts: shared `ChartTooltip` (neu-convex, RTL); daily focus has Y-max on visual left; hour histogram labels every hour 0–23 under bars (`dir=ltr` axis).

- Fonts: **Vazirmatn** (UI) + **JetBrains Mono** (`.num` for dates/digits). Base scale: `--font-scale: 1.2` on `:root`.

- Icons: **Font Awesome 6** via CDN; React wrapper `client/src/components/ui/Icon.jsx`.

- Sidebar on the right; desktop width **21vw**; mobile drawer **80vw**.

- Detail panel: metadata column on the right; history timeline in sticky left aside (~360px open / ~52px collapsed rail); opens horizontally left→right. Pencil icon on editable history cards. Preference in `localStorage` `pm-history-open`.

- Tasks catalog (nav «تسک‌ها»): grid (~3/row) or list; layout key `pm-tasks-layout`. Header: status filter chips (`همه` + `STATUS_OPTIONS`) + optional tag `Select` when tags exist (client-side on `status` / `tags`). Card shows root project, title, status/priority/due (semantic `soft-*` badges), relative created label (`ایجاد: امروز` / `دیروز` / `N روز پیش` via `relativePastFa` on frontmatter `created_at`; absolute Jalali in `title`), start-work; tags as colored chips at card bottom (`TAG_BADGE_COLORS`).
- Timeline status-change chips: keep page RTL (no `dir="ltr"`). DOM order `from` then `arrowLeft` then `to` → visual destination on the left (arrow points to it). Dot uses `statusBadge(ev.to)` so it matches the destination badge (#27).
- Badge semantics live in `constants.js`: `STATUS`, `PRIORITY`, `DUE_TONE_BADGE`; neutral/muted uses `soft-slate` (tokens in `neu-tokens` / `neu-theme`).
- **Status color consistency (required):** Any UI that shows a task status — `StatusBadge`, timeline dots on status-change events, log modal from/to chips, board column headers — MUST use `STATUS[status].badge` via `statusBadge(status)` (or `StatusBadge`). Never hardcode `soft-blue` / `soft-orange` / etc. for a status. For log `status:` events, color the timeline dot and the **destination** chip from `ev.to` (e.g. backlog→active → active blue). Dot fill uses the matching `--badge-*-text` token so it matches the badge icon color.

- Project tree folder icons by depth: root orange, mid purple, nested green (`tree-folder-icon--root|parent|child`).
- Project tree status badges (`.tree-status-badge`): full text when the row is wide; at `@container tree-row (max-width: 280px)` collapse to colored-dot-only so the task title keeps priority (`title` / `aria-label` retain the full status label). Task cards elsewhere keep full-text badges.
- Project tree row titles: truncated labels (`truncate`) expose the full name via native `title` on the row title button (`TreeNode`) so hover reveals the name when the sidebar is narrow or nesting is deep.

- Toasts top-left; timeline spine on the right.

- Main content scroller in `AppShell`: `p-5 sm:p-6` so outer neu shadows (~24px) are not clipped by `overflow-y-auto`; `scrollbar-none` hides the scrollbar while keeping wheel/touch scroll.
- For custom select chevrons (`.select-wrap i`), native browser arrow is disabled on `<select>` via `appearance: none` (+ vendor prefixes) to avoid double indicators. Do not remove `appearance: none` when reverting opaque-bg experiments (#23/#24).
- Form controls inside `.neu-concave` use `background: transparent` and `color: var(--text-dark)` so the parent concave well (inset shadow) remains visible. Do not set opaque `background-color: var(--bg)` on those children (#23 attempt broke field appearance and was reverted).
- Form placeholders (`input` / `textarea` `::placeholder`): `color-mix(in srgb, var(--text-faint) 80%, transparent)` with `opacity: 1` — ~20% quieter than full `--text-faint` so empty fields feel less cluttered (global rule in `neu-components.css`).
- Native `<select>` dropdown popup in dark mode: keep select face transparent; style via `color-scheme: inherit` on the select and `option { background: var(--bg); color: var(--text-dark) }` (#28). Do not paint opaque bg on the `<select>` itself.
- `JalaliDatePicker` input keeps `bg-transparent` inside `.neu-concave`; vendor datepicker popup colors are not overridden in `neu-components.css`.
- `FrontmatterEditor` field `یادداشت زمینه` has no helper hint text; keep this area visually minimal.
- `FrontmatterEditor` tags: chip UI (`.tag-chip-input` + `badge soft-*`); Enter commits, × / Backspace-on-empty removes; no comma-help caption under the field. Persist as `tags: string[]`.
- `FrontmatterEditor` due date: show only the bare stored Gregorian `YYYY-MM-DD` under the picker (no «میلادی ذخیره‌شده» prefix, no Shamsi caption). Estimate minutes: no echo caption under the input.
- Sidebar main nav wrapper uses slightly larger top spacing (`pt-2` instead of `pt-1`) so the first nav card sits lower.
- Use `.num` only for pure numeric tokens; Persian duration phrases from `formatDurationFa` (e.g., `۴ دقیقه`) and relative past labels from `relativePastFa` (e.g., `۳ روز پیش`) should render without `.num` to preserve RTL order.
- `Kpi` values use `.num` only when `numeric=true`; mixed Persian label+number values (e.g., `۲ روز`) must set `numeric={false}`.
- Jalali datetimes from `formatDateTime` (day + month name + time) must not use `.num`; keep RTL so the day stays first visually.
- `LogTimeline` is newest-first; badge «آخرین» marks the top card (`isLatest` when display index is `0`).
- `LogTimeline` collapses horizontally on desktop (`lg`): narrow left rail ↔ 360px panel (`transition-[width]`). Collapsed rail uses vertical label + `chevronRight`; open header uses `chevronLeft`. Default closed; persist `pm-history-open`. Mobile keeps a compact horizontal toggle.
- `LogTimeline` list wrapper uses `py-3` so first/last neu card shadows are not clipped by the side-panel `overflow-y-auto` scroller.
- Timeline cards show title + clamped body + `relativePastFa` meta only; optional link is an icon on the card (full URL in detail modal). Cards use `min-width: 0` / `overflow: hidden` / `break-words` so long URLs never spill.
- Detail modal for a history event: full content, absolute Jalali datetime, link chip, and «ویرایش» when the event is editable (`work` / `note` / `focus:stopped`).
- `BoardView` column card lists (`overflow-y-auto`) use `p-3` so `neu-convex` card shadows are not clipped on any side.



# Stack



- Tailwind CSS **v4** + `@tailwindcss/vite`

- Token files: `client/src/styles/neu-tokens.css`, `neu-theme.css`, `neu-components.css`

- Entry: `client/src/index.css` imports style layers + react-md-editor overrides



# Primitives



| Class | Use |

|-------|-----|

| `neu-convex` | Cards, panels, navbar, sidebar |

| `neu-concave` | Inputs, active nav, timeline aside |

| `neu-flat` | Icon wells, small controls |

| `neu-btn` | Interactive icon/text buttons |

| `btn btn-primary` | Primary CTA (blue gradient) |

| `btn btn-outline` | Secondary |

| `btn btn-dashed btn-sm` | Sidebar tree add buttons (پروژه/تسک) — `padding: 10px 12px`; icons `size={18}` |

| `side-nav-item` | Sidebar workspace nav — `padding: 16px 12px` |

| `tree-row` | Project tree list rows — `min-height: 46px`; indent `depth × 24 + 12px` inline-start |

| `tree-icon-btn` | Tree row icon buttons — `28×28px` |

| `tree-status-badge` | Status pill inside tree rows — compact padding/font |

| `badge soft-{color}` | Status/priority/due/tag pills — green/blue/orange/red/purple/slate |

| `.tag-chip-input` | Tags field in `FrontmatterEditor` — neu-concave + chip badges |



# Agent Notes

- `pm-ui-kit.md` (v2.0) is updated to align with neumorphic system — use it for project-specific component patterns (tree, timeline, modal, toast).
- Read the skill's `tokens.md`, `primitives.md`, and `components.md` before visual changes. Never use `border` + white card fills on neu surfaces.


