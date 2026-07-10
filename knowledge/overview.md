---
type: Project Overview
title: ProjectManagment Overview
description: Local-first personal project management app overview.
sensitivity: private
status: active
tags: [project-management, overview, local-first]
resource: ../AGENT.md
timestamp: 2026-07-04T00:00:00+04:00
---

# Purpose

Local-first personal project management tool. User data is stored as Markdown files with YAML frontmatter on disk. The architecture is split into an Express server and a React/Vite client.

# Current Status

- Phases 0–2 (core CRUD, focus tracking, UI): complete
- Roadmap Phase A–C + D1: complete (shared time engine, Jalali/Today, checklist/palette/board, Insights)
- 2026-07-08 UX: end-focus skip-log, history pencil edit, Jalali datepicker, projects catalog, stats hard-reset
- 2026-07-10: multi-focus — up to 4 concurrent `is_current` tasks (additive start, per-task clear)
- Remaining roadmap: D2/D3 (weekly review, focus health), E (recurring, reminders, shortcuts, export)
- See `development-roadmap.md` for the full plan.

# Critical Rules

- `status` can vary per item; up to **4** tasks may have `is_current: true` concurrently (`shared/focus.js`).
- `is_current` changes only through `PUT /api/current`.
- Adding focus with `path` is **additive** (does not stop other focuses). A 5th focus returns 400 with a Persian limit message.
- Ending focus: `{ clear: true, path }` (path required when multiple are focused); requires `stop_note` unless `skip_log: true`. Stopping one does not stop the others.
- `## Log`: new events append; editing title/description of an existing line via UI pencil is allowed; `POST /api/stats/reset` can wipe log content. Kinds: `status:`, `focus:`, `note:`, `work:`.
- Task notes UI removed; history is the single source via `LogTimeline`. Pre-log body content on disk is preserved but not edited in UI.
- Deletes are permanent.
- Seed is one-shot via `data/.seed-done`.
- `data/` has its own git repository and must not be committed into the code repository.
- UI is Persian and RTL. Visual design: Neumorphic Soft UI (Tailwind v4; see `knowledge/ui/design-system.md`).

# Agent Notes

- Start from `AGENTS.md` and `knowledge/index.md`.
- End-user install/run docs live in root `README.md` (keep in sync when scripts, ports, or env vars change).
- Use `AGENT.md` for detailed legacy project memory.
- Update `KNOWN_ISSUES.md` when fixing or discovering a bug root cause.
