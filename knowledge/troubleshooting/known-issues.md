---
type: Troubleshooting
title: ProjectManagment Known Issues
description: Durable troubleshooting rules linked to the detailed known issues log.
sensitivity: private
status: active
tags: [project-management, troubleshooting, known-issues]
resource: ../../KNOWN_ISSUES.md
timestamp: 2026-07-04T00:00:00+04:00
---

# Source Of Truth

Detailed bug reports, root causes, fixes, and lessons live in `../../KNOWN_ISSUES.md`.

# Durable Rules

- Flex children that must not shrink need `shrink-0`; buttons that must remain one-line also need `whitespace-nowrap`.
- Any UI text with `truncate` needs a full-text `title` (or equivalent tooltip) — ProjectTree row labels included (KNOWN_ISSUES #30).
- Recursive tree node initial state should not default to open unless the node is special, like `_inbox`.
- Every creatable entity needs a top-level creation path.
- Magic strings like `_inbox` must be constants.
- Sidebar drag-and-drop rules:
  - task to folder means move
  - project folder to same-level folder means reorder
  - `_inbox` is not draggable or reorderable
- Dev startup should kill previous port processes before starting.
- Seed/initialization must be idempotent and one-shot.
- Rename should update frontmatter title, not file/folder path.
- Avoid `$` with multiline regex for Markdown block boundaries; use `findLogSectionRange` for any Log extract/merge (KNOWN_ISSUES #7, #31).
- After any server mutation that updates `## Log`, clear client `logDraft` before relying on reloaded `item.body` — otherwise the timeline stays stale (see KNOWN_ISSUES #13).
- Multiple `useTree` / `useCurrent` consumers must share Zustand cache + fetch dedupe — do not reintroduce per-hook local tree state. If `bumpTree` can fire while a `/tree` fetch is in flight, compare `treeVersion` at start vs end and refetch (KNOWN_ISSUES #32).
- Call `invalidateTreeCache` only via `autoCommit` (or deliberately once) after disk mutation — do not double-call in the same route handler.
- Parents with `overflow: auto/hidden` that host neumorphic children need padding ≥ shadow blur — main content ~`--blur` / 24px (#14); nested card lists (BoardView columns, LogTimeline) ~4–12px (`p-3` / `py-3`) (#25).
- For custom `<select>` icons, disable native select indicator with `appearance: none` (+ `-webkit-appearance`/`-moz-appearance`) to prevent duplicate arrows (see KNOWN_ISSUES #15, #24). When reverting other select styles, do not drop `appearance: none` if a custom chevron remains.
- Avoid applying `.num` (LTR/isolated) to Persian duration strings like `۴ دقیقه`; keep those spans RTL to prevent bidi reordering (see KNOWN_ISSUES #16).
- In reusable KPI/value components, make numeric typography optional (e.g., `numeric` prop) so mixed RTL strings like `۲ روز` can bypass `.num` (see KNOWN_ISSUES #17).
- Frontmatter field helpers: do not echo input values with labeled captions; bare stored values only when useful (see KNOWN_ISSUES #19).
- Do not put `.num` on Jalali `formatDateTime` / month-name dates — LTR isolate moves the day numeral (see KNOWN_ISSUES #18).
- TaskCard created line uses frontmatter `created_at` only (not mtime/`updated_at`); format with `relativePastFa` and no `.num` (see KNOWN_ISSUES #22).
- `writeItem` must not overwrite an existing `created_at` (see KNOWN_ISSUES #22).
- `LogTimeline` displays newest-first (sort by timestamp desc); the «آخرین» badge is `i === 0`, not `length - 1`. Keep `ev.index` as the file-order index for edits (see KNOWN_ISSUES #20).
- In `work:` log lines, **both** quoted title and description groups must be non-greedy (`.*?`); a greedy title steals `" | "desc` when a link is present (see KNOWN_ISSUES #11, #26).
- Textarea → log line: always collapse newlines before write (`sanitizeLogField`); parse with `splitLogLines` so old wrapped entries still become `work` cards, not raw `unknown` (see KNOWN_ISSUES #29).
- Status from/to rows: prefer page RTL with `arrowLeft` so the arrow points at destination (`ev.to`); timeline dots use `statusBadge(ev.to)`. Do not mix `dir="ltr"` with `arrowLeft` (see KNOWN_ISSUES #27).
- Timeline cards: never render full URLs in the narrow card — icon only; full link in the detail modal. Use `min-w-0` + `overflow: hidden` + `break-words` on card text (see KNOWN_ISSUES #26).
- Insights bar charts: do not use row `items-end` with percentage-height fills — stretch the track and pin the fill with `absolute; bottom: 0` (see KNOWN_ISSUES #21).
- `computeSessions` must sort focus events by timestamp; never assume `## Log` file order. Stats should only count open sessions when `is_current` is true; `skip_log` must still append `focus: stopped` to close duration (see KNOWN_ISSUES #21).
- Multi-focus: up to 4 `is_current` tasks (`shared/focus.js`). Adding focus is additive; clear with `{ clear: true, path }` when more than one is focused. Do not assume a single global current.
- Inside `.neu-concave`, keep child input/select/textarea `background: transparent` so the parent inset shadow stays visible. Do not paint opaque `var(--bg)` on those children (KNOWN_ISSUES #23). For dark native `<select>` popup, use `color-scheme` + `option` colors instead (#28).

# Agent Rule

When fixing a bug, update `../../KNOWN_ISSUES.md` with root cause and lesson, then update this summary if the lesson becomes durable.
