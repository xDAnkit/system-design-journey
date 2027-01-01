# Docs

Reading order for anyone joining this app, human or agent.

| Doc | Read it when |
|---|---|
| [01-architecture.md](./01-architecture.md) | first. layers and data flow |
| [02-folder-structure.md](./02-folder-structure.md) | before creating a file |
| [03-design-tokens.md](./03-design-tokens.md) | before styling anything |
| [04-components.md](./04-components.md) | before making a component. check for a duplicate |
| [05-naming-conventions.md](./05-naming-conventions.md) | before naming a file |
| [06-services.md](./06-services.md) | before calling an API |
| [07-state-management.md](./07-state-management.md) | before adding state |
| [08-routing.md](./08-routing.md) | before adding a route |
| [09-testing.md](./09-testing.md) | before writing a test |
| [10-mocks.md](./10-mocks.md) | while there is no backend |
| [11-roadmap.md](./11-roadmap.md) | to see what is still a folder only |
| [12-contributing.md](./12-contributing.md) | before a feature. the step list |
| [13-review-checklist.md](./13-review-checklist.md) | before saying done |
| [14-agent-setup.md](./14-agent-setup.md) | to see which AI editor reads which rule file |
| [templates/](./templates) | copy-paste file sets |
| [decisions/](./decisions) | why the shape is what it is |

## The three sources of truth

| Question | File |
|---|---|
| What may import what | `rules/scoped/frontend.md` at the repo root |
| How do I add a feature | `docs/12-contributing.md` |
| What exists already | `docs/04-components.md` |

Nothing else is authoritative. If a doc and the rule disagree, the rule wins, and the doc gets fixed in the same change.
