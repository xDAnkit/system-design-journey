# Template: slice and saga

Used by a page that owns state.

## X.Types.ts

```ts
export type XStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface XItem {
  id: string
  name: string
}

export interface XState {
  status: XStatus
  items: XItem[]
  error?: string
}
```

## X.Slice.ts

```ts
import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { XItem, XState } from './X.Types'

const initialState: XState = { status: 'idle', items: [] }

const slice = createSlice({
  name: 'x',
  initialState,
  reducers: {
    loadRequested(state) {
      state.status = 'loading'
      state.error = undefined
    },
    loadSucceeded(state, action: PayloadAction<XItem[]>) {
      state.status = 'ready'
      state.items = action.payload
    },
    loadFailed(state, action: PayloadAction<string>) {
      state.status = 'error'
      state.error = action.payload
    },
  },
})

export const xActions = slice.actions
export const xReducer = slice.reducer
```

## X.Saga.ts

```ts
import { call, put, takeLatest } from 'redux-saga/effects'
import { loadXPage } from './X.Services'
import { xActions } from './X.Slice'
import type { XItem } from './X.Types'

function* loadXWorker() {
  try {
    const items: XItem[] = yield call(loadXPage)
    yield put(xActions.loadSucceeded(items))
  } catch (error) {
    yield put(xActions.loadFailed((error as Error).message))
  }
}

export function* xSaga() {
  yield takeLatest(xActions.loadRequested.type, loadXWorker)
}
```

## Register

1. Add `xReducer` to `src/store/rootReducer.ts`
2. Add `xSaga` to `src/store/rootSaga.ts`
3. The page dispatches `xActions.loadRequested()` on mount

## Rules

| Rule | Why |
|---|---|
| one slice per page | state stays owned |
| saga only for side effects | plain reducers stay pure |
| errors land in state | the page shows `ErrorView` |
| no toast call inside a saga | notifier stays in the page |
