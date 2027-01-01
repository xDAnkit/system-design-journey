# State management

Three levels. Pick the smallest one that works.

| Level | Tool | Use for |
|---|---|---|
| local | `useState` inside one component | open closed, hover, one form field |
| shared | `src/context` | auth user, theme, cart count, toast |
| page | `X.Slice.ts` plus `X.Saga.ts` | data a route loads and keeps while mounted |

## Decide in one question

Ask: does any component outside this page need the value?

| Answer | Level |
|---|---|
| no, only this component | local |
| yes, the whole app | context |
| no, but the page loads it from a service | page slice |
| yes, and it is small and rarely changes | context |

If the value is a copy of server data, and only one page reads it, do not put it in context.

## Page slice

One slice per page, inside the page folder. Names are fixed.

| File | Holds |
|---|---|
| `X.Slice.ts` | `createSlice`, reducers, selectors |
| `X.Saga.ts` | `takeLatest` watchers, the async work |
| `X.Services.ts` | the calls the saga makes |

Action names use one pattern:

| Action | Meaning |
|---|---|
| `loadRequested` | the page mounted or the user retried |
| `loadSucceeded` | data arrived |
| `loadFailed` | the call failed, store a message |

The slice never calls a service. The saga never holds UI state. The layout never calls a service.

## Current state

Redux is not installed yet. `src/store/*` and every `X.Slice.ts` and `X.Saga.ts` are comment only, so the app still builds.

To enable it:

1. Install `@reduxjs/toolkit`, `react-redux`, `redux-saga`.
2. Fill `src/store/index.ts`, `rootReducer.ts`, `rootSaga.ts`.
3. Turn one page slice on and move its mock read into `X.Services.ts`.
4. Wrap the app with the provider in `src/main.tsx`.

Do one page first. Do not convert every page in one change.
