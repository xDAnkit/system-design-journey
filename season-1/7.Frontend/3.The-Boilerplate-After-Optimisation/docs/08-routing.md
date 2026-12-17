# Routing

One page folder per route. One row per route in `src/routes/routes.config.ts`.

## Row shape

```ts
{ path: '/cart', role: 'customer', element: Cart }
```

| Field     | Meaning                                                  |
| --------- | -------------------------------------------------------- |
| `path`    | URL path, lowercase, kebab-case                          |
| `role`    | who may open it: `public`, `customer`, `admin`, `seller` |
| `element` | lazy loaded page component, one chunk per route          |

## Guards

| Guard            | Job                                                    |
| ---------------- | ------------------------------------------------------ |
| `ProtectedRoute` | signed out user goes to `/signin`                      |
| `RoleRoute`      | a role that may not open the page goes to `/forbidden` |

Guards wrap a route. A page never checks the role itself, and never redirects on its own.

## Path map

| Area     | Prefix    | Example                                |
| -------- | --------- | -------------------------------------- |
| public   | `/`       | `/`, `/not-found`                      |
| customer | `/`       | `/cart`, `/orders`, `/account/profile` |
| admin    | `/admin`  | `/admin/products`                      |
| seller   | `/seller` | `/seller/payouts`                      |

## Adding a route

1. Create the page folder under `src/components/pages/<area>/<Name>`.
2. Add the row to `routes.config.ts`.
3. Wrap it with `ProtectedRoute` or `RoleRoute`, never both, once guards are on.
4. Add the folder name to `docs/04-components.md`.
5. Run `pnpm check:structure`.

## Current state

`react-router` is installed. `AppRouter.tsx` renders one `Route` per row in `appRoutes`. Every page is created with `React.lazy` in `routes.config.ts`, so each route gets its own chunk and the shared shell stays in the main bundle. `App.tsx` wraps `AppRouter` in `Suspense` with a centered spinner fallback while a chunk loads. Unknown paths redirect to `/`.

`src/App.tsx` wraps the app in `BrowserRouter`, keeps the demo nav from `navLinks` in `src/mocks/site.mock.ts`, and mounts `AppRouter` inside `ErrorBoundary`.

`Link` renders a react-router link for internal targets and a plain anchor for external ones. `AppRouter` gets `navigate` from `useNavigate` and passes it to each page as `onNavigate`, so a page never imports the router.

`ProtectedRoute.tsx` sends a signed out user to `/signin` and keeps the return path in router state. `RoleRoute.tsx` sends a signed in user on the wrong role to their own home. The guards are live on every non public route in `appRoutes`.

## Hard rules

| Rule                                | Why                            |
| ----------------------------------- | ------------------------------ |
| A page never imports another page   | pages stay independent         |
| A page never reads the URL for role | the guard does it              |
| One page per file                   | a route must be loadable alone |
