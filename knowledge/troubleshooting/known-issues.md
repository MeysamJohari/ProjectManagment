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
- Avoid `$` with multiline regex for Markdown block boundaries.
- After any server mutation that updates `## Log`, clear client `logDraft` before relying on reloaded `item.body` — otherwise the timeline stays stale (see KNOWN_ISSUES #13).

# Agent Rule

When fixing a bug, update `../../KNOWN_ISSUES.md` with root cause and lesson, then update this summary if the lesson becomes durable.
