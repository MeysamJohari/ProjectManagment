---

type: Design System

title: ProjectManagment UI Design System

description: Neumorphic Soft UI (Persian RTL) — canonical skill reference.

sensitivity: internal

status: active

tags: [project-management, ui, rtl, design-system, neumorphic]

resource: ~/.agents/skills/neumorphic-dashboard-ui/SKILL.md

timestamp: 2026-07-07T00:00:00+04:00

---



# Source Of Truth



Neumorphic Dashboard UI skill: `~/.agents/skills/neumorphic-dashboard-ui/`



Legacy PM UI Kit (`pm-ui-kit.md`) is superseded for visual design.



# Principles



- Persian-first RTL interface (`lang="fa" dir="rtl"`).

- **Neumorphism / Soft UI** — single-tone background `#f1f3f6` (light); depth via dual `box-shadow` only (no flat borders on surfaces).

- Light + dark themes via `[data-theme="light|dark"]` on `<html>`; persisted in `localStorage` key `pm-theme`.

- Accent palette: navy `#2d3648` + muted pastels (green/blue/orange/red/purple).

- Fonts: **Vazirmatn** (UI) + **JetBrains Mono** (`.num` for dates/digits). Base scale: `--font-scale: 1.2` on `:root`.

- Icons: **Font Awesome 6** via CDN; React wrapper `client/src/components/ui/Icon.jsx`.

- Sidebar on the right; desktop width **21vw**; mobile drawer **80vw**.

- Detail panel: metadata column on the right; history timeline in sticky left aside (~360px); pencil icon on editable history cards.

- Tasks catalog (nav «تسک‌ها»): grid (~3/row) or list; layout key `pm-tasks-layout`. Card shows root project, title, status, created date, start-work.

- Project tree folder icons by depth: root orange, mid purple, nested green (`tree-folder-icon--root|parent|child`).

- Toasts top-left; timeline spine on the right.



# Stack



- Tailwind CSS **v4** + `@tailwindcss/vite`

- Token files: `client/src/styles/neu-tokens.css`, `neu-theme.css`, `neu-components.css`

- Entry: `client/src/index.css` imports style layers + react-md-editor overrides



# Primitives



| Class | Use |

|-------|-----|

| `neu-convex` | Cards, panels, navbar, sidebar |

| `neu-concave` | Inputs, active nav, timeline aside |

| `neu-flat` | Icon wells, small controls |

| `neu-btn` | Interactive icon/text buttons |

| `btn btn-primary` | Primary CTA (blue gradient) |

| `btn btn-outline` | Secondary |

| `btn btn-dashed btn-sm` | Sidebar tree add buttons (پروژه/تسک) — `padding: 10px 12px`; icons `size={18}` |

| `side-nav-item` | Sidebar workspace nav — `padding: 16px 12px` |

| `tree-row` | Project tree list rows — `min-height: 46px`; indent `depth × 24 + 12px` inline-start |

| `tree-icon-btn` | Tree row icon buttons — `28×28px` |

| `tree-status-badge` | Status pill inside tree rows — compact padding/font |

| `badge soft-{color}` | Status/priority pills |



# Agent Notes



Read the skill's `tokens.md`, `primitives.md`, and `components.md` before visual changes. Never use `border` + white card fills on neu surfaces.


