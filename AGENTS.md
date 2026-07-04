# ProjectManagment

Local-first personal project management app. Data is stored as Markdown files with YAML frontmatter on disk; server and client are separate.

## Stack

- Server: Node.js, Express, Markdown/YAML frontmatter, simple-git
- Client: React, Vite, Tailwind, Zustand
- Data: local Markdown files under `data/` with an independent git repository

## Run

Run from the project root:

- `npm install`
- `npm install --prefix server`
- `npm install --prefix client`
- `npm run dev`

## Low-Token Knowledge Map

- `knowledge/index.md` - OKF project map
- `knowledge/overview.md` - purpose, status, and project rules
- `knowledge/architecture.md` - server/client/data architecture
- `knowledge/decisions.md` - durable decisions
- `knowledge/credentials.md` - secret references only
- `knowledge/troubleshooting/known-issues.md` - lessons from known issues
- `knowledge/ui/design-system.md` - UI design system summary

## Existing Detailed Memory

- `AGENT.md` - legacy detailed project memory
- `KNOWN_ISSUES.md` - detailed bug/root-cause log
- `personal-pm-build-plan-v2.md` - build plan
- `pm-ui-kit.md` - full UI kit

## Agent Rules

- Read `knowledge/index.md` before project work.
- Open only the concept files relevant to the task.
- After meaningful changes, update `knowledge/` and relevant legacy memory files.
- Never write raw secrets, tokens, passwords, keys, cookies, or `.env` contents.
