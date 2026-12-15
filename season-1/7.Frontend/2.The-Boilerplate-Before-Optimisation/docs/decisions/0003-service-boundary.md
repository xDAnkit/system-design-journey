# 0003 One service boundary

Status: Accepted
Date: 2026-12-12

## Context

HTTP calls spread into components fast. Then a URL change touches twenty files, a retry rule is written three times, and no one knows which error shape a screen expects.

## Decision

Three rules, checked by `pnpm check:structure`:

| Rule | Where |
|---|---|
| only `services/http` calls fetch | everything else calls it |
| only `services/storage` touches localStorage | no direct `localStorage` in components |
| a component never imports `@/services` | it gets data from a page `X.Services.ts` |

Flow:

```
component <- page X.Services.ts <- services/<domain> <- services/http
```

One domain, one folder, three files: `x.types.ts`, `x.service.ts`, `index.ts`. A mapper goes in `x.mapper.ts` when the API shape and the app shape differ.

## Consequences

| Good | Cost |
|---|---|
| one place for auth header, retry, error mapping | one extra hop for a simple call |
| a screen can run on mocks without code change | the page service file must stay thin |
| an error type is shared | the http module is a bottleneck for review |

## Alternatives rejected

| Option | Why not |
|---|---|
| fetch inside a component | no retry, no auth, no shared error |
| a global api client used everywhere | it becomes the whole app's coupling point |
| one service file for all domains | it grows past reading size in a month |
