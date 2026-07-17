---
type: Decisions
title: ProjectManagment Decisions
description: Durable project decisions in OKF format.
sensitivity: private
status: active
tags: [project-management, decisions, adr]
resource: ../AGENT.md
timestamp: 2026-07-04T00:00:00+04:00
---

# Decision Log

## 2026-07-04 — Adopt OKF Knowledge Layer

**Context:** The project used `AGENT.md` and `KNOWN_ISSUES.md` as detailed memory, but the user wants all active projects to follow one OKF standard.

**Decision:** Add `AGENTS.md` as the low-token entrypoint and `knowledge/` as the OKF knowledge layer. Keep `AGENT.md` and `KNOWN_ISSUES.md` as detailed legacy memory during transition.

**Alternatives:** Rename or delete `AGENT.md`. Rejected because it contains rich project context and detailed history.

**Consequences:** Future agents start from `AGENTS.md` and `knowledge/index.md`, then open detailed legacy files only when needed.

**Status:** active

## 2026-07-05 — History-Only Task Body; Structured Work Entries

**Context:** Task notes duplicated what `LogTimeline` already captured. Users also needed to end a focus session without immediately starting a new one.

**Decision:** Remove `TaskNotes` UI. Extend log format with `work:` entries (`title | description | optional link`). Add clear-focus flow via `PUT /api/current` without `path`. Pre-log markdown in existing files is preserved on disk.

**Alternatives:** Keep notes and sync to log. Rejected as redundant UX.

**Consequences:** Manual history uses `AddLogEntryModal` / `EndFocusModal` with shared `WorkEntryFields`. Legacy `note:` entries still parse and display.

**Status:** active

## 2026-07-07 — Theme Toggle via CSS Variables

**Context:** UI appeared dark on Windows/Chrome without code changes; v1 was light-only with no `color-scheme` guard. User requested a manual light/dark toggle, not a forced revert to light.

**Decision:** Move PM color tokens to CSS variables in `index.css`. Tailwind `pm.*` maps to `var(--pm-*)`. Toggle in `TopBar` sets class `.dark` on `<html>` and persists `pm-theme` in `localStorage`. Default remains light; `:root { color-scheme: light }` blocks browser auto-dark.

**Alternatives:** Per-component `dark:` Tailwind classes only. Rejected — too many touch points for static hex palette.

**Consequences:** All surfaces follow theme via variables; `bg-white` replaced with `bg-pm-bg-surface` where found.

**Status:** active

## 2026-07-07 — Resizable Sidebar + Mobile Drawer

**Context:** Creating a folder collapsed the tree and kicked the user out of inline add mode. User also wanted resizable sidebar and mobile hamburger menu.

**Decision:** Persist `expandedTreePaths` in Zustand. Refetch tree without full-page skeleton. Desktop sidebar **21vw**; mobile drawer **80vw** from `right-0` + TopBar hamburger + backdrop. `useIsDesktop` splits render paths.

**Alternatives:** Pixel resize with localStorage. Replaced by fixed viewport percentages per user request.

**Alternatives:** Keep local open state and lift only on create. Rejected — any tree remount still loses state.

**Consequences:** `TreeNode` reads expand state from store; `useTree` only shows skeleton on first load.

**Status:** active

## 2026-07-07 — Neumorphic Dashboard UI Migration

**Context:** PM UI Kit used flat cards, borders, and purple brand. User requested full visual rewrite with the `neumorphic-dashboard-ui` skill while preserving all app behavior.

**Decision:** Migrate client to Tailwind v4 + neumorphic tokens (`neu-tokens/theme/components.css`). Replace `lucide-react` with Font Awesome 6 (`Icon.jsx`). Keep `data-theme` + `pm-theme` for light/dark. No server/API/store logic changes.

**Alternatives:** Partial token swap on Tailwind v3. Rejected — skill canonical path is Tailwind v4.

**Consequences:** `pm-ui-kit.md` updated to v2.0 aligning with neumorphic system; `knowledge/ui/design-system.md` points to neumorphic skill. Status/priority badges use `badge soft-*` classes.

**Status:** active

## 2026-07-07 — Phase C: Task Depth + Collapsible Sidebar

**Decision:** Checklist as `## Checklist` markdown section (not frontmatter). Tag filter client-side on tree meta. Command palette client-only (Ctrl+K). Kanban uses existing `POST /api/item` status change (server appends log). Desktop sidebar collapses to 72px icon rail; tree hidden when collapsed; state in `pm-sidebar-collapsed`.

**Status:** active

## 2026-07-07 — Shared Log/Time Engine + Performance Measurement (Roadmap Phase A)

**Context:** The app captured focus start/stop timestamps in `## Log` but never computed durations. `parseLogLine` was hand-mirrored in `server/lib/log.js` and `client/src/lib/format.js` (drift risk, KNOWN_ISSUES rule J). No time measurement, no analytics, no tests.

**Decision:** Introduce a repo-root `shared/` ESM module as the single source of truth:
- `shared/log.js` — line builders + parser + `findLogSectionRange`/`parseLogFromBody`. Server re-exports it; client imports via Vite alias `@shared`.
- `shared/duration.js` — focus **session/duration engine** (`computeSessions`, `totalFocusMs`, `attributeMsByDay`, `openSessionSince`, `formatClock`, `formatDurationMs`).
- `shared/__tests__/*` — `node --test shared/` (root `npm test`). Root `package.json` is now `type: module`.
- `server/lib/stats.js` + `GET /api/stats?days=|from=&to=` — aggregates time per day/project/tag/task, sessions, streak, context-switches, peak hour, estimate-vs-actual.
- Additive frontmatter: `due_date`, `tags[]`, `estimate_minutes`, `completed_at` (auto-set on status→done).

**Consequences:** Log parsing can no longer drift. Analytics unlocked. `pickDisplayMeta` carries the new fields.

**Status:** active

## 2026-07-07 — Time Management UI + Jalali (Roadmap Phase B)

**Decision:** Dates render in **Jalali** via `Intl('fa-IR')` (`formatDateTime`, `formatJalali`, `formatJalaliShort`, `dueLabel`, `dueDaysDiff`). `GET /api/today` now returns `{ current(+since), overdue, today, upcoming }` buckets (due within 7 days). `FrontmatterEditor` gains due date, time estimate, and tags. Live focus timer in `CurrentBanner`/Today hero via `useNow` + `LiveClock` (fed by `current.since`). Client-only **Pomodoro** (`PomodoroCard`, localStorage `pm-pomodoro`).

**Status:** active

## 2026-07-07 — Insights Dashboard (Roadmap Phase D1)

**Decision:** New `insights` view (`InsightsView` + `useStats`) with neumorphic bar charts (inline concave-track + gradient fill, no chart lib per skill). **KPI row (2026-07-07 refresh):** tasks done in range, work log entries, active tasks, streak days, total tasks, backlog — not focus-time averages. Streak counts days with any activity (work entry, completion, or focus). Range selector 7/30/90. Nav item in `Sidebar`; `App.jsx` routes by `view` enum. **2026-07-10:** daily/hour bars use stretch + absolute fills; `computeSessions` sorts by timestamp and only counts open sessions for `is_current` tasks.

**Status:** active

## 2026-07-08 — Functional UX batch

**Context:** Users needed to abandon focus without logging, see/edit work entries in history, pick due dates in Jalali, browse projects as a catalog, and hard-reset mistaken focus time.

**Decision:**
- `skip_log` on clear-focus (still writes `focus: stopped | ""` so duration closes; no work entry / no stop_note required); pencil edit for log lines (no raw editor); vendor Jalali datepicker for `due_date` (Gregorian storage); Projects catalog with grid/list + start-work; `POST /api/stats/reset` clears `## Log` on disk.

**Consequences:** Agents must clear client logDraft after server focus mutations; reset is destructive and irreversible.

**Status:** active

## 2026-07-10 — FrontmatterEditor helper declutter

**Context:** Due-date and estimate fields showed redundant captions (Shamsi line, labeled Gregorian, minutes echo), making DetailPanel look busy.

**Decision:** Under due date, show only the bare stored Gregorian `YYYY-MM-DD` (no «میلادی ذخیره‌شده» prefix, no Shamsi caption). Under estimate minutes, show no helper caption. Keep the inputs themselves.

**Status:** active

## 2026-07-10 — Tags as chip input

**Context:** Tags were a plain comma-separated text field with a help caption; users wanted discrete colored chips.

**Decision:** Replace the tags `Input` with `TagChipInput` (Enter commits, × / Backspace-on-empty removes). Reuse `badge soft-*` colors. Drop the comma-help caption. Persist unchanged as frontmatter `tags: string[]`.

**Status:** active

## 2026-07-10 — Single-line log fields (no raw newlines)

**Context:** Work entries from a multiline Textarea could embed `\n` inside `work: "…" | "…"`, so `split('\n')` left an unclosed quote and the timeline showed raw `work:…` as `unknown` (no title/edit).

**Decision:** Sanitize log text fields to one physical line (`sanitizeLogField`). Parse via `splitLogLines` (rejoin continuations) with a fallback for unclosed description quotes. Keep the quoted `work:` format unchanged.

**Status:** active

## 2026-07-10 — TaskCard created date relative

**Context:** TaskCard showed absolute Jalali `created_at`; users wanted relative labels and confirmation the value was not mtime/`updated_at`.

**Decision:** Display `ایجاد: {relativePastFa(created_at)}` from frontmatter only; absolute Jalali in tooltip. `writeItem` treats `created_at` as immutable after first set. Do not wrap relative labels in `.num`.

**Status:** active

## 2026-07-10 — Semantic TaskCard badge colors + tags on card

**Context:** Status/priority/due badges were hard to scan at a glance; catalog cards showed tags as plain truncated text.

**Decision:** Centralize semantic maps in `constants.js` (`STATUS`, `PRIORITY`, `DUE_TONE_BADGE`, `TAG_BADGE_COLORS`). Add `soft-slate` for neutral/muted. TaskCard renders all tags as wrapping colored chips at the bottom of the card (above «شروع کار»), sharing `TAG_BADGE_COLORS` with `FrontmatterEditor`.

**Status:** active

## 2026-07-10 — Status color consistency everywhere

**Context:** Timeline status dots were always orange; log modal from/to chips were hardcoded slate/blue — mismatched `StatusBadge` / task card colors.

**Decision:** Single source `STATUS[status].badge` via `statusBadge()`. Status-change timeline dots and destination chips use `ev.to`. Dot CSS `.timeline-dot.soft-*` fills with `--badge-*-text` (same as badge icon). Documented in `knowledge/ui/design-system.md` and `AGENT.md` contract 18.

**Status:** active

## 2026-07-10 — Tasks catalog status/tag filter

**Context:** Users wanted to narrow the Tasks catalog (e.g. active only, done only) from the header bar.

**Decision:** Client-side filter in `ProjectsView` / `TasksCatalog` header: neu chips for `همه` + `STATUS_OPTIONS` (`active`/`paused`/`done`/`backlog`); optional compact `Select` for tags when any exist. Missing status treated as `backlog`. Empty filter → EmptyState with clear action.

**Status:** active

## 2026-07-10 — Multi-focus (up to 4 concurrent)

**Context:** User sometimes waits on one task while advancing others and needs several simultaneous focuses, not forced single-task switching.

**Decision:** Allow up to **4** tasks with `is_current: true` (`shared/focus.js`). `PUT /api/current` with `path` **adds** focus without stopping others. A 5th returns 400 with Persian limit message. Clear with `{ clear: true, path }` so stopping one leaves the rest. API returns `currents[]` (+ legacy `current` = first). Client store/banner/Today list up to 4; each task keeps its own `## Log` focus sessions for stats.

**Alternatives:** Keep forced switch + stop_note; soft “offer to stop one” on 5th. Rejected — user preferred a clear hard cap and additive multi-focus.

**Consequences:** `PauseNoteModal` حذف شد؛ مسیر شروع کار دیگر switch+stop_note اجباری نیست. Agents must pass `path` when clearing under multi-focus. Open-session stats already keyed by per-task `is_current` remain correct.

**Status:** active

## 2026-07-10 — Daily focus chart aligned to Jalali month, storage stays Gregorian

**Context:** «زمان تمرکز روزانه» rendered one bar per day of the raw fetched range (last N days), so columns did not line up with the Persian calendar the user thinks in.

**Decision:** `DailyBars` builds one column per day of the **current Jalali month** via `currentJalaliMonthDays()` (`client/src/lib/format.js`, `Intl` persian calendar with latin digits). Each entry carries the Gregorian `YYYY-MM-DD` key plus the Jalali day number, and is joined against server `perDay` — **storage, API, and `dayKey` remain Gregorian**. Jalali day numbers label each column (today highlighted); future days and days outside the fetched range are dimmed (`opacity-40`). Axis labels (max / ۰) sit in a row above the chart.

**Alternatives:** Convert stored keys to Jalali. Rejected — Gregorian keys are the cross-file contract (`shared/duration.js` `dayKey`, stats API).

**Status:** active

## 2026-07-12 — Safe optimization pass (no API/UX contract change)

**Context:** After many incremental features, dead deps/code and duplicated fetches/I/O accumulated.

**Decision:** (1) Remove unused client/server deps and dead modules (`PauseNoteModal.jsx` deleted from disk, `moveToTrash`, orphan CSS). (2) Centralize tree + currents in Zustand with fetch dedupe; lazy-load views; shared 1s `useNow` ticker; path-level expand selectors. (3) Cache `buildTree` with mutation invalidation via `autoCommit` only (no duplicate `invalidateTreeCache` in routes); stats single-scan with bodies; scoped `git add`; `extractLogSection` via `findLogSectionRange`. (4) Move `dayKey` / `dueDaysDiff` / slug helpers to `shared/date.js` + `shared/slug.js`. (5) `useTree` compares `treeVersion` at fetch start vs end — if `bumpTree` ran mid-flight, refetch so the cache is not left stale.

**Alternatives:** Large rewrite of views folder structure. Deferred — behavior-preserving cleanup first.

**Consequences:** `npm test` covers shared + `server/__tests__/files.test.js`. Agents must invalidate tree via `autoCommit` / `invalidateTreeCache` on new mutation paths. Concurrent mount dedupe stays; mid-fetch bumps are handled in `finally`.

**Status:** active

## Existing Durable Decisions

- `DATA_DIR = ./data` inside the project.
- `data/` is ignored by the code repository and has its own git repository.
- Server uses ESM.
- Log format lives only in `shared/log.js` (server/client import it).
- Seed sample files are one-shot.
- Vite reads root `.env` with `loadEnv(mode, '..', '')`.
- Dev API calls use same-origin `/api`; production can use `VITE_API_URL`.
