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

## Existing Durable Decisions

- `DATA_DIR = ./data` inside the project.
- `data/` is ignored by the code repository and has its own git repository.
- Server uses ESM.
- `parseLogLine` exists on both server and client and must stay mirrored.
- Seed sample files are one-shot.
- Vite reads root `.env` with `loadEnv(mode, '..', '')`.
- Dev API calls use same-origin `/api`; production can use `VITE_API_URL`.
