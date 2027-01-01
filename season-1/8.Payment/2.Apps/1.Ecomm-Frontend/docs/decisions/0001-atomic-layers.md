# 0001 Atomic layers with a one way import

Status: Accepted
Date: 2026-12-12

## Context

The drawing places every screen part in a layer: atoms, molecules, organisms, templates, pages. Without a rule, a button folder ends up importing a page, and reuse stops.

## Decision

Five layers, in this order only:

```
atoms -> molecules -> organisms -> templates -> pages
```

| Layer | May import |
|---|---|
| atoms | hooks, context, types, styles |
| molecules | atoms, hooks, context |
| organisms | atoms, molecules, other organisms, own `X.Service.ts` |
| templates | atoms, molecules, organisms |
| pages | templates, organisms, own `X.Services.ts` |

No layer may import a layer above it. `pnpm check:structure` fails a build on a broken direction.

## Consequences

| Good | Cost |
|---|---|
| a visual change touches one folder | a section with two pages must become an organism |
| a component is testable alone | a small wrapper file per layer |
| an agent can place new code without asking | the layer must be chosen before coding |

## Alternatives rejected

| Option | Why not |
|---|---|
| one flat `components/` folder | no reuse signal, duplicates appear |
| feature folders with all layers inside | the same button gets built per feature |
| allow any import and review by eye | rules drift as soon as two people work |
