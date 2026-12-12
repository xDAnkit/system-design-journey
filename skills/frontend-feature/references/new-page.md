# New page

A page is a route. It owns its own state and its own `Parts/`.

## File set

With state:

```
pages/customer/Cart/
├── Cart.Layout.tsx
├── Cart.Styles.module.css
├── Cart.Types.ts
├── Cart.Tests.ts
├── Cart.Services.ts
├── Cart.Slice.ts
├── Cart.Saga.ts
├── Parts/
│   └── CartLine/
└── index.ts
```

Without state: drop `Slice` and `Saga`.

## Rules

| File | Job |
|---|---|
| `X.Layout.tsx` | page shell, composes templates and organisms |
| `X.Services.ts` | page API calls, wraps `services/` |
| `X.Slice.ts` | page state, one slice per page |
| `X.Saga.ts` | side effects for that slice |
| `Parts/` | pieces used only by this page. If two pages need it, move it to organisms |

A page must never import another page. Shared pieces move up a layer.

## Steps

1. Copy the file set from `docs/templates/page.md`.
2. Add `Parts/` only if a piece is page specific.
3. Add the route in `src/routes/routes.config.ts`:

```ts
{
  path: '/cart',
  element: <Cart />,
  role: 'customer',
  lazy: true,
}
```

4. Add the guard if the route needs auth or a role: `ProtectedRoute` or `RoleRoute`.
5. Add the lazy import in `src/routes/AppRouter.tsx`.
6. Register the page in `docs/04-components.md` with layer `page`.
7. Add a test with `it.todo` for the main states: loading, empty, error, filled.

## Before finishing

- [ ] page has a route entry and a lazy import
- [ ] guard applied if the route is private
- [ ] `Parts/` used only by this page
- [ ] no page to page import
- [ ] loading, empty, error states all present
- [ ] registry row added
