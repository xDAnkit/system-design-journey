---
name: frontend-feature
description: Add or change a feature in the Season 1 frontend app under season-1/7.Frontend. Use when creating a component, page, service, hook, route, or mock. Enforces layer order, file suffixes, registry update, and docs.
---

# Frontend feature

Load this before any edit under `season-1/7.Frontend/`.

## Steps

1. Read three files from `season-1/7.Frontend/1.The-Boilerplate/`: `docs/04-components.md`, `docs/02-folder-structure.md`, `docs/05-naming-conventions.md`.
2. Pick one layer. One answer only.
3. Copy the matching template from `docs/templates/`.
4. Create the folder and file set, add the `index.ts` barrel.
5. Add types first, then mock data, then service, then slice and saga only if the page owns state.
6. Add the route if the work is a page.
7. Add a row to `docs/04-components.md` with status `skeleton`.
8. Run `pnpm check:structure`, `pnpm lint`, `pnpm test`, `pnpm build`.
9. Walk `docs/13-review-checklist.md` before saying done.

## Pick the layer

| Situation | Layer |
|---|---|
| Small visual unit, no other component | atom |
| Two or three atoms combined | molecule |
| A page section, may fetch data | organism |
| Page skeleton with slots | template |
| A route that owns state | page |
| Talks to the API | service |
| Reusable stateful logic | hook |
| Pure function | util |

## References

| File | Load when |
|---|---|
| `references/new-component.md` | atom, molecule, organism |
| `references/new-page.md` | new route |
| `references/new-service.md` | new API call or domain |
| `references/new-feature.md` | feature touching more than one layer |
| `references/review-checklist.md` | before finishing |

## Hard stops

- No axios outside `services/http`.
- No localStorage outside `services/storage`.
- No hex color in `.Styles.module.css`.
- No page to page import.
- No component calling a service directly, except an organism's own `X.Service.ts`.
- No new folder without a barrel and a registry row.
