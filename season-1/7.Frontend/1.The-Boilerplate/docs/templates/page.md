# Template: page

Path: `src/components/pages/<area>/X/`

## Full file set

```
X/
├── X.Layout.tsx
├── X.Styles.module.css
├── X.Types.ts
├── X.Tests.ts
├── X.Services.ts
├── X.Slice.ts
├── X.Saga.ts
├── Parts/
├── index.ts
```

Drop `Slice` and `Saga` when the page has no state.

## X.Types.ts

```ts
export interface XState {
  status: 'idle' | 'loading' | 'ready' | 'error'
  error?: string
}
```

## X.Layout.tsx

```tsx
/**
 * Layer: pages
 * Purpose: TODO one line
 * Route: TODO path
 * TODO: loading, empty, error, filled
 */
import { MainLayout } from '@/components/templates'
import styles from './X.Styles.module.css'

export function X() {
  return (
    <MainLayout>
      <div className={styles.root}>{/* TODO: organisms and Parts */}</div>
    </MainLayout>
  )
}
```

## X.Services.ts

```ts
/**
 * Page level API. Wraps services/.
 * TODO: replace with the real call.
 */
export async function loadXPage() {
  // TODO: return productService.list()
  return null
}
```

## X.Slice.ts

```ts
import { createSlice } from '@reduxjs/toolkit'
import type { XState } from './X.Types'

const initialState: XState = { status: 'idle' }

const slice = createSlice({
  name: 'x',
  initialState,
  reducers: {
    // TODO: setLoading, setReady, setError
  },
})

export const xActions = slice.actions
export const xReducer = slice.reducer
```

## X.Saga.ts

```ts
import { takeLatest } from 'redux-saga/effects'

// TODO: worker calls X.Services.ts, then dispatches slice actions
function* loadXWorker() {
  yield
}

export function* xSaga() {
  yield takeLatest('x/load', loadXWorker)
}
```

## X.Tests.ts

```ts
describe('X page', () => {
  it.todo('shows the loading state')
  it.todo('shows the empty state')
  it.todo('shows the error state')
  it.todo('renders data')
})
```

## Parts

A part is a piece only this page uses. Same five file pattern, folder inside `Parts/`.

If a second page needs the part, move it to `components/organisms/` instead.

## Route

Add to `src/routes/routes.config.ts`:

```ts
{ path: '/x', element: <X />, role: 'customer', lazy: true }
```

Add the lazy import in `src/routes/AppRouter.tsx`.

## index.ts

```ts
export { X } from './X.Layout'
```
