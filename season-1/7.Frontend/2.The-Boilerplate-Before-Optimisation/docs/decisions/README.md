# Decisions

One file per decision that is expensive to reverse. Short, dated, with the rejected options written down.

| File | Decision | Status |
|---|---|---|
| [0001-atomic-layers.md](./0001-atomic-layers.md) | five layers, one way imports | Accepted |
| [0002-pages-stay-isolated.md](./0002-pages-stay-isolated.md) | a page never imports a page | Accepted |
| [0003-service-boundary.md](./0003-service-boundary.md) | only `services/http` calls fetch | Accepted |
| [0004-styling-engine.md](./0004-styling-engine.md) | CSS Modules, `X.Styles.module.css` | Accepted |
| [0005-mocks-first.md](./0005-mocks-first.md) | mocks are the first data source | Accepted |

Add a file when a choice affects more than one folder. Do not add one for a local detail.
