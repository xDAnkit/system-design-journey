# Frontend

Season 1 frontend track. One app, built up from a plain Vite template into a full e-commerce boilerplate.

## Contents

| Folder | What it is |
|---|---|
| `1.The-Boilerplate/` | the app. Vite, React 19, TypeScript |

## Run

```
cd 1.The-Boilerplate
pnpm install
pnpm dev
```

| Command | Does |
|---|---|
| `pnpm dev` | dev server |
| `pnpm build` | typecheck then build |
| `pnpm lint` | oxlint |
| `pnpm check:structure` | layer, naming, hex and registry check |

The skeleton was written once by `node scripts/scaffold.mjs`. That script only adds missing files, and its `--force` flag rewrites generated files, so do not use `--force` after hand edits.

## Structure

```
src/
├── styles/tokens     design tokens
├── components/
│   ├── atoms         smallest units
│   ├── molecules     atoms combined
│   ├── organisms     page sections
│   ├── templates     layout shells
│   └── pages         routes
├── services          the only place that talks outside
├── context           cross page providers
├── hooks             reusable stateful logic
├── utils             pure functions
├── store             redux wiring
└── routes            route table and guards
```

Full tree: `1.The-Boilerplate/docs/02-folder-structure.md`

Styling is CSS Modules. Every component owns a `X.Styles.module.css`, and every value comes from `src/styles/tokens` or a CSS variable. Reason: `docs/decisions/0004-styling-engine.md`.

All 14 atoms, all 24 molecules, all 29 organisms and all 10 templates are styled and usable with real props. Five pages compose them end to end: `public/Home`, `customer/Catalog/ProductList`, `customer/Cart`, `customer/Checkout` and `admin/Dashboard`. `src/App.tsx` switches between those five with local state, so no router is installed yet.

## Before you add a feature

| Read | Where |
|---|---|
| Layer rules and hard stops | `rules/scoped/frontend.md` at the repo root |
| Step list | `1.The-Boilerplate/docs/12-contributing.md` |
| File templates | `1.The-Boilerplate/docs/templates/` |
| Existing components | `1.The-Boilerplate/docs/04-components.md` |
| Agent skill | `skills/frontend-feature/SKILL.md` at the repo root |

## AI editors

Every editor reads the same source. See `1.The-Boilerplate/docs/14-agent-setup.md`.

| Tool | File |
|---|---|
| Claude Code | `CLAUDE.md` |
| Copilot | `.github/copilot-instructions.md` |
| Cursor | `.cursor/rules/frontend.mdc` |
| Qoder | `.qoder/rules/frontend.md` |
| Antigravity, Codex | `AGENTS.md` |

Regenerate the adapters after a rule change:

```
scripts/sync-agent-rules.sh
```
