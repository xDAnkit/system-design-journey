# 0005 Mocks before the backend

Status: Accepted
Date: 2026-12-12

## Context

The screens are being built before any API exists. Two ways to start: wait for the API, or build against a fake data layer and swap it later.

## Decision

Build against mocks, behind a page service file.

```
page Layout -> X.Services.ts -> src/mocks
```

When the API lands, only the middle changes:

```
page Layout -> X.Services.ts -> services/<domain> -> services/http
```

Rules:

| Rule | Why |
|---|---|
| mocks are typed with a real interface | a shape change is a build error |
| one mock file per domain | easy to find, easy to delete |
| a component never reads a mock | the swap stays in one file |
| the mock is deleted in the same change as the real call | no dead data |

## Consequences

| Good | Cost |
|---|---|
| UI and rules can be finished before the API | mock shapes can drift from the real API |
| every page has a loading, empty and error path early | the swap needs a careful review |
| demos work offline | mocks must be maintained while they live |

## Alternatives rejected

| Option | Why not |
|---|---|
| hardcoded arrays inside components | the swap touches many files |
| wait for the API | no UI progress, no early feedback |
| a fake server from day one | heavy for a learning repo, hides the seam |
