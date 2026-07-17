---
type: Architecture
title: ProjectManagment Architecture
description: Server, client, and data architecture.
sensitivity: private
status: active
tags: [project-management, architecture, express, react]
resource: ../AGENT.md
timestamp: 2026-07-04T00:00:00+04:00
---

# Structure

- Root package orchestrates server and client with `concurrently`; root is `type: module` and runs tests (`npm test` → `shared/**` + `server/**/*.test.js`).
- `shared/` — framework-agnostic ESM used by BOTH server and client (single source of truth): `log.js`, `duration.js` (re-exports `dayKey` from `date.js`), `focus.js`, `date.js` (`dayKey`, `dueDaysDiff`), `slug.js`, `__tests__/`.
- `server/` contains the Express app, routes, data helpers, tree builder (in-memory cache + `invalidateTreeCache` on mutation), stats engine (single scan with `includeBodies`), trash purge, and backup (`autoCommit` with optional scoped paths).
- `client/` contains the React/Vite UI, Zustand store (shared tree + currents cache), hooks with fetch dedupe, lazy-loaded views, and UI components. Imports shared code via Vite alias `@shared`.
- `data/` contains user Markdown files and has its own independent local git repository.

# Server

- Express API runs on port `4001`.
- Routes include `tree`, `item`, `today`, `current`, `project`, and `stats`.
- `GET /api/stats?days=30` (or `from`/`to`) → analytics via `server/lib/stats.js` + `shared/duration.js`: `totals` (doneCount, workEntryCount, activeCount, totalTaskCount, backlogCount, streakDays, legacy focus fields), `perDay` (each day: `date`, `focusMs`, `contributors[]` with task/project titles for chart hover), `perProject` (rows include `project`, `title` from `_project.md`, `focusMs`), `perTag`, `perTask`, `hourHistogram`, `estimate`. Streak = consecutive days with work, completion, or focus.
- `GET /api/today` → `{ current, currents[], overdue[], today[], upcoming[] }` bucketed by `due_date` (≤7 days), status `active`, or priority `today`. Each current entry includes `since`.
- `GET /api/current` → `{ currents[], current }` where each entry has `since` = ISO start of that task's open focus session (`openSessionSince`). Cap: `MAX_CURRENT_FOCUS` (4) in `shared/focus.js`.
- `POST /api/item/log` accepts structured work entries (`title`, `description`, `link`, optional `status`) or legacy `text`.
- `PUT /api/current` with `path` **adds** focus (additive; does not stop others). At the cap, returns 400 with Persian `FOCUS_LIMIT_MESSAGE_FA`. Clear with `{ clear: true, path }` (path required if multiple focused); requires `stop_note` **unless** `skip_log: true`. Even with `skip_log`, a `focus: stopped | ""` line is appended so duration sessions close. Stopping one task leaves other focuses running.
- `appendToLog` appends at the **end** of `## Log` (oldest→newest). `computeSessions` still sorts by timestamp so legacy prepended logs pair correctly.
- Stats open-session rule: only tasks with `is_current: true` contribute an open (unstopped) focus session to analytics (multi-focus safe — each task's log is independent).
- `POST /api/stats/reset` `{ scope: 'task'|'project', path }` clears `## Log` content on disk (project = all tasks under folder); drops `is_current` if needed.
- `clearItemLog` in `server/lib/files.js`; log helpers `replaceLogLineAt` / `clearLogSectionContent` in `shared/log.js`.
- Status→`done` auto-sets `completed_at`; leaving `done` clears it (in `item.js` POST + `current.js`).
- File operations use safe path resolution to prevent traversal.
- `writeItem` must preserve append-only `## Log` on ordinary saves via `mergeBodyPreservingLog` + `findLogSectionRange` (not EOF regex). Client may replace individual lines via full body save.
- Tree: `buildTree()` caches meta-only trees until `invalidateTreeCache()` (called from `autoCommit`). Stats uses `buildTree({ includeBodies: true })` once — no per-task `readItem`.

# Client

- Vite dev server runs on port `5173`.
- UI is Persian RTL.
- Views: `today`, `board`, `insights`, `projects` (enum in Zustand `view`).
- **Projects view / Tasks catalog:** when nothing selected, lists all tasks (grid ~3 cols or list). Each card: root project name, title, status/priority/due, relative `created_at` (`relativePastFa`), start-work. Click opens `DetailPanel` for that task. Nav label: «تسک‌ها» (`VIEWS.projects`).
- Desktop sidebar collapsible to icon rail (`sidebarCollapsed`, `pm-sidebar-collapsed`); expanded width 21vw.
- Command palette: Ctrl+K (`paletteOpen`); search + quick capture + view jump.
- Task body sections: optional pre-content, `## Checklist`, `## Log`.
- Jalali due date picker: vendor scripts under `client/public/vendor/persian-datepicker/` + `JalaliDatePicker`.
- The app uses local API calls through the Vite proxy in development.
- `DetailPanel` two-column from `lg`: metadata right, `LogTimeline` sticky left (~360px). Pencil edit on work/note/focus-stop cards; no raw log editor. Timeline is newest-first (sort by timestamp desc); «آخرین» badge on the top card; edit uses file-order `ev.index`.
- Client store: `currents[]` (up to 4); tree cache (`tree`, `treeLoading`, `treeVersion`) shared across `useTree` consumers; `CurrentBanner` / Today list multiple focuses. Views lazy-loaded from `App.jsx`.
- `useNow(1000)` shares one interval across LiveClock/Pomodoro subscribers.

# Data Contract

Items are Markdown files with YAML frontmatter:

```yaml
title: "..."
type: task | project
status: active | paused | done | backlog
priority: today | high | normal | low
is_current: false
created_at: "ISO"   # immutable after first write; UI created label reads only this
updated_at: "ISO"
last_note: "..."
```

# Important Invariant

Log parsing now lives ONLY in `shared/log.js`. `server/lib/log.js` re-exports it and `client/src/lib/format.js` imports it via `@shared`. Never re-implement the parser in either side — edit `shared/log.js` and run `npm test`.

# Data Model Additions (Phase A)

Additive, backward-compatible frontmatter: `due_date` (YYYY-MM-DD stored Gregorian; UI Jalali via persian-datepicker), `tags` (string[]), `estimate_minutes` (number), `completed_at` (ISO, auto). Dates also format via `Intl('fa-IR')`.
