---
type: Credential References
title: ProjectManagment Credential References
description: Secret references and environment handling.
sensitivity: secret-ref
status: active
tags: [project-management, credentials, env]
resource: ../.env.example
timestamp: 2026-07-04T00:00:00+04:00
---

# Rule

Do not store raw secrets in this file.

# Environment Files

- `.env` exists locally and is ignored by `.gitignore`.
- `.env.example` may contain safe placeholder values only.

# Required Security Check

Before pushing or sharing this repository, verify `.env` is not tracked:

- `git ls-files -- .env`

Expected result: no output.

# Agent Notes

- Do not read or print `.env` unless explicitly required and approved.
- Do not copy `.env` values into OKF, logs, commits, or chat.
