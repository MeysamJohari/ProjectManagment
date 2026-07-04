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

- Root package orchestrates server and client with `concurrently`.
- `server/` contains the Express app, routes, data helpers, tree builder, trash cleanup, and backup logic.
- `client/` contains the React/Vite UI, Zustand store, hooks, and UI components.
- `data/` contains user Markdown files and has its own independent local git repository.

# Server

- Express API runs on port `4001`.
- Routes include `tree`, `item`, `today`, `current`, and `project`.
- File operations use safe path resolution to prevent traversal.
- `writeItem` must preserve append-only `## Log`.

# Client

- Vite dev server runs on port `5173`.
- UI is Persian RTL.
- The app uses local API calls through the Vite proxy in development.

# Data Contract

Items are Markdown files with YAML frontmatter:

```yaml
title: "..."
type: task | project
status: active | paused | done | backlog
priority: today | high | normal | low
is_current: false
created_at: "ISO"
updated_at: "ISO"
last_note: "..."
```

# Important Invariant

`server/lib/log.js` and `client/src/lib/format.js` both parse log lines. If log format changes, update both sides together.
