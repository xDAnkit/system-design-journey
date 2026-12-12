# New service

A service module is the only place that talks to the outside world.

## File set

```
services/product/
├── product.service.ts
├── product.types.ts
├── product.mapper.ts
└── index.ts
```

## Rules

| Rule | Why |
|---|---|
| `axios` lives only in `services/http` | one place for base URL, token, retry, refresh |
| a service returns typed data | no `any` leaves a service |
| a service reads mocks while there is no backend | pages stay stable when the API arrives |
| no React import in a service | services stay testable without a DOM |
| no store import in a service | the caller decides what to store |

## Steps

1. Add request and response types in `x.types.ts`.
2. Add `x.mapper.ts` if the API shape differs from the app shape.
3. Add methods in `x.service.ts`:

```ts
export async function listProducts(query: ProductQuery): Promise<ProductPage> {
  // TODO: replace mock with http.get('/products', { params: query })
  return listProductsMock(query)
}
```

4. Export from `services/index.ts`.
5. Add a row to `docs/06-services.md` with the real endpoint and the mock it uses.
6. If the mock file does not exist, add it under `src/mocks/` and register it in `docs/10-mocks.md`.

## Errors

| Case | Service behaviour |
|---|---|
| network fail | throw a typed `ApiError`, let the caller show the error view |
| 401 | `http` interceptor refreshes once, then throws |
| 403 | throw `ForbiddenError`, the route guard handles the rest |
| empty list | return an empty page, not `null` |

## Before finishing

- [ ] types added, no `any`
- [ ] mock wired
- [ ] exported from `services/index.ts`
- [ ] `docs/06-services.md` row added
- [ ] no component imported
