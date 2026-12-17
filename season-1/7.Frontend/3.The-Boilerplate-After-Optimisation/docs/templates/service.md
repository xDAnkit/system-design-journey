# Template: service

Path: `src/services/<domain>/`

Files: `<domain>.service.ts`, `<domain>.types.ts`, `<domain>.mapper.ts`, `index.ts`

## <domain>.types.ts

```ts
export interface XQuery {
  page?: number
  limit?: number
}

export interface XItem {
  id: string
  name: string
}

export interface XPage {
  items: XItem[]
  totalCount: number
}

export interface XApiItem {
  _id: string
  name: string
}
```

## <domain>.mapper.ts

```ts
import type { XApiItem, XItem } from './<domain>.types'

export function toXItem(api: XApiItem): XItem {
  return { id: api._id, name: api.name }
}
```

## <domain>.service.ts

```ts
/**
 * Domain: <domain>
 * TODO: replace the mock with http once the API exists.
 */
import { http } from '@/services/http'
import { toXItem } from './<domain>.mapper'
import type { XPage, XQuery } from './<domain>.types'

export async function listX(query: XQuery = {}): Promise<XPage> {
  // TODO: const { data } = await http.get<XPage>('/x', { params: query })
  // TODO: return { items: data.items.map(toXItem), totalCount: data.totalCount }
  return { items: [], totalCount: 0 }
}
```

## index.ts

```ts
export * from './<domain>.service'
export type * from './<domain>.types'
```

Then add `export * from './<domain>'` to `src/services/index.ts`.

## Rules

| Rule | Why |
|---|---|
| axios only in `services/http` | one base URL, one refresh path |
| return typed data | no `any` escapes |
| mock lives in `src/mocks/` | one switch point |
| no React import | the module stays testable |
| no store import | the caller decides |
