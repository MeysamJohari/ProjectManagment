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

- Phase 0: complete
- Phase 1: complete
- Phase 2: complete
- Phase 3: recurring tasks, out of current scope
- Phase 4: search, out of current scope

# Critical Rules

- `status` can vary per item; `is_current` is globally unique.
- `is_current` changes only through `PUT /api/current`.
- Switching focus requires `stop_note` when another task is current.
- `## Log` is append-only.
- Deletes are permanent.
- Seed is one-shot via `data/.seed-done`.
- `data/` has its own git repository and must not be committed into the code repository.
- UI is Persian and RTL.

# Agent Notes

- Start from `AGENTS.md` and `knowledge/index.md`.
- Use `AGENT.md` for detailed legacy project memory.
- Update `KNOWN_ISSUES.md` when fixing or discovering a bug root cause.
