# Mocks

There is no backend yet. Mocks are the first data source, and they are a real data source, not a placeholder.

## Rules

| Rule                                                    | Why                                             |
| ------------------------------------------------------- | ----------------------------------------------- |
| One file per domain in `src/mocks`                      | easy to find and easy to delete                 |
| Typed with a real interface                             | a shape change breaks the build, not the screen |
| No mock import inside `services/http`                   | the network module stays honest                 |
| A page reads a mock through `X.Services.ts`             | the swap to the real call touches one file      |
| The mock is deleted in the same change as the real call | no dead files                                   |

## Files

| File                   | Data                                                                                     |
| ---------------------- | ---------------------------------------------------------------------------------------- |
| `products.mock.ts`     | product list rows                                                                        |
| `categories.mock.ts`   | category rows                                                                            |
| `cart.mock.ts`         | cart lines                                                                               |
| `orders.mock.ts`       | customer orders                                                                          |
| `orders-admin.mock.ts` | admin order table rows                                                                   |
| `users.mock.ts`        | users and roles                                                                          |
| `search.mock.ts`       | type ahead suggestions                                                                   |
| `stats.mock.ts`        | dashboard metrics for admin, seller and customer                                         |
| `site.mock.ts`         | brand, footer columns and demo nav links                                                 |
| `home.mock.ts`         | home hero slides, popular searches, trust items, category copy and customer testimonials |

## Flow while there is no backend

```
page Layout -> X.Services.ts -> src/mocks -> screen
```

Mocks also seed the GET API. `pnpm generate:api` reads `src/mocks` and writes
JSON into `public/api`, so the app reads the same data over `/api/*.json`.
Any image path without a matching file falls back to `compressed/default.webp`.

## Flow after the backend lands

```
page Layout -> X.Services.ts -> services/<domain> -> services/http -> screen
```

Only the middle of the chain changes. The page and its components do not change.

## Add a mock

1. Add the interface and one row to the matching file in `src/mocks`.
2. Export the row from `src/mocks/index.ts` when more than one page needs it.
3. Read it from a page `X.Services.ts`, never from a component.

## Never do

| Wrong                            | Why                             |
| -------------------------------- | ------------------------------- |
| a mock object inside a component | the swap is hidden in JSX       |
| a mock inside a slice            | state and data get mixed        |
| a mock with `any`                | the real shape is never checked |
