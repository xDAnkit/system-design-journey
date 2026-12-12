# Routing

One page folder per route. One row per route in `src/routes/routes.config.ts`.

## Row shape

```ts
{ path: '/cart', role: 'customer', lazy: true }
```

| Field | Meaning |
|---|---|
| `path` | URL path, lowercase, kebab-case |
| `role` | who may open it: `public`, `customer`, `admin`, `seller` |
| `lazy` | load the page chunk on first visit |
| `element` | the page component, added when react-router is installed |

## Guards

| Guard | Job |
|---|---|
| `ProtectedRoute` | signed out user goes to `/signin` |
| `RoleRoute` | a role that may not open the page goes to `/forbidden` |

Guards wrap a route. A page never checks the role itself, and never redirects on its own.

## Path map

| Area | Prefix | Example |
|---|---|---|
| public | `/` | `/`, `/not-found` |
| customer | `/` | `/cart`, `/orders`, `/account/profile` |
| admin | `/admin` | `/admin/products` |
| seller | `/seller` | `/seller/payouts` |

## Adding a route

1. Create the page folder under `src/components/pages/<area>/<Name>`.
2. Add the row to `routes.config.ts`.
3. Wrap it with `ProtectedRoute` or `RoleRoute`, never both.
4. Add the folder name to `docs/04-components.md`.
5. Run `pnpm check:structure`.

## Current state

react-router is not installed. `AppRouter.tsx`, `ProtectedRoute.tsx` and `RoleRoute.tsx` are comment only, so the app still builds. `appRoutes` holds the paths without elements.

Until then `src/App.tsx` keeps a local `path` state and renders one of the five built pages from a `PAGES` map. The demo nav comes from `navLinks` in `src/mocks/site.mock.ts`.

To enable it:

1. Install `react-router`.
2. Fill `AppRouter.tsx` from `appRoutes`.
3. Mount `AppRouter` in `App.tsx`.
4. Remove `element` from the type once every row has one.

## Hard rules

| Rule | Why |
|---|---|
| A page never imports another page | pages stay independent and lazy |
| A page never reads the URL for role | the guard does it |
| One page per file | a route must be loadable alone |
