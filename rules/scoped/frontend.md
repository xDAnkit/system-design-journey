---
description: Layer, folder, and naming rules for the Season 1 frontend app
alwaysApply: false
trigger: glob
globs:
  - "**/season-1/7.Frontend/**"
paths:
  - "**/season-1/7.Frontend/**"
---

# Frontend

The app lives in `season-1/7.Frontend/1.The-Boilerplate`. Layers run one direction:

`styles/tokens -> atoms -> molecules -> organisms -> templates -> pages`

A layer may only import from layers on its left. Every layer may import `styles/`, `types/` and pure `utils/`.

| Layer | May import | Must not import |
|---|---|---|
| tokens, styles | itself only | components, hooks, services, store |
| atoms | tokens, utils, types | molecules, organisms, templates, pages, hooks, services, store |
| molecules | atoms, tokens, UI hooks, types | organisms, templates, pages, services, store |
| organisms | atoms, molecules, other organisms, hooks, context, own `X.Service.ts` | templates, pages, direct `services/` calls |
| templates | any component, slot props | services, store, pages |
| pages | any layer, own `Parts/`, `X.Services.ts`, `X.Slice.ts`, `X.Saga.ts` | other pages |
| services | utils, types, config | components, pages, hooks, store |
| context | services, types, utils | components, pages |
| hooks | services, context, store, utils | components, pages |
| utils | nothing app specific | everything else |

File rules inside a component folder:

| File | Rule |
|---|---|
| `X.Component.tsx` | markup only. No fetch, no axios, no localStorage, no business rules |
| `X.Styles.module.css` | token values only. CSS Modules. No raw hex, no magic numbers |
| `X.Types.ts` | props and local types only. Never imports a page |
| `X.Tests.ts` | one test file per component folder |
| `index.ts` | barrel export. Every folder has one |
| `X.Service.ts` | organism data only, calls `services/` |
| `X.Layout.tsx` | page shell only |
| `X.Slice.ts`, `X.Saga.ts` | page state only |

Hard stops. Do not do these:

- `axios` or `fetch` outside `src/services/http/`
- `localStorage` or `sessionStorage` outside `src/services/storage/`
- hex color or pixel literal inside a `.Styles.module.css`
- a page importing another page
- an atom or molecule importing a service
- user visible text without an i18n key
- a new component folder without a row in `docs/04-components.md`
- a file name that does not follow the suffix table

Before adding anything, read `season-1/7.Frontend/1.The-Boilerplate/docs/12-contributing.md`. The full step list lives there. `skills/frontend-feature/SKILL.md` points at the same steps.

| Source of truth | File |
|---|---|
| Naming | `docs/05-naming-conventions.md` |
| Folders | `docs/02-folder-structure.md` |
| Components | `docs/04-components.md` |
