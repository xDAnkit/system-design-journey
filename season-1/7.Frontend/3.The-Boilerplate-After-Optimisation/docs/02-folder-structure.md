# Folder structure

Root is `src/`. Every folder has an `index.ts` barrel.

```
src/
├── styles/          design tokens and global css
├── mocks/           typed fake data, replaced by the API later
├── components/
│   ├── atoms/       smallest visual units
│   ├── molecules/   two or three atoms together
│   ├── organisms/   page sections, may fetch
│   ├── templates/   layout shells with slots
│   └── pages/       routes, own state and Parts/
├── routes/          route table and guards
├── services/        the only place that talks outside
├── context/         cross page providers
├── hooks/           reusable stateful logic
├── utils/           pure functions
├── store/           redux store, root reducer, root saga
├── config/          env and app constants
├── types/           shared app types
└── test/            test setup and render helper
```

| Folder                 | Put here                                               | Do not put here                    |
| ---------------------- | ------------------------------------------------------ | ---------------------------------- |
| `styles/tokens`        | color, spacing, typography, radius, shadow, breakpoint | component styles                   |
| `components/atoms`     | Icon, Text, Badge, Spinner                             | anything with API or state         |
| `components/molecules` | Button, Input, FormField, PriceTag                     | page layout                        |
| `components/organisms` | Header, ProductCard, CartDrawer                        | route logic                        |
| `components/templates` | MainLayout, Modal, EmptyState                          | fetching                           |
| `components/pages`     | one folder per route, `Parts/` inside                  | another page                       |
| `routes`               | path, element, guard                                   | components                         |
| `services`             | request, mapper, types, mock switch                    | React code                         |
| `context`              | Auth, Theme, Cart, Toast                               | one screen state                   |
| `hooks`                | `useX`                                                 | JSX                                |
| `utils`                | `X.Utils.ts` pure functions, plus `cx` for class names | app imports                        |
| `store`                | store wiring, root reducer, root saga                  | feature slices, those sit in pages |
| `config`               | env parsing, constants                                 | secrets                            |
| `types`                | shared types                                           | service specific types             |
| `test`                 | setup, custom render                                   | product tests                      |

## Page folder

```
pages/customer/Cart/
├── Cart.Layout.tsx
├── Cart.Styles.module.css
├── Cart.Types.ts
├── Cart.Tests.ts
├── Cart.Services.ts
├── Cart.Slice.ts
├── Cart.Saga.ts
├── Parts/
├── index.ts
```

A page without state drops `Slice` and `Saga`.

## Current build status

The skeleton is generated and it builds. `node scripts/scaffold.mjs` created it once from a manifest, and it will only write missing files on a later run.

| Group         | Folders | State                                         |
| ------------- | ------- | --------------------------------------------- |
| atoms         | 14      | styled from tokens, real props and states     |
| molecules     | 24      | all styled from tokens, real props and states |
| organisms     | 29      | styled from tokens, real props and states     |
| templates     | 11      | styled, real slot APIs                        |
| pages         | 16      | 5 built end to end, 11 markers only           |
| services      | 24      | stub, `http` and `storage` are real           |
| hooks         | 15      | stub                                          |
| utils         | 9       | real pure functions                           |
| context       | 4       | provider and hook ready                       |
| store, routes | 5 + 4   | comment only, waiting for packages            |

`docs/11-roadmap.md` lists what is still a folder only, and `docs/04-components.md` has the status of every component.

Do not run `node scripts/scaffold.mjs --force` after hand edits. It rewrites generated files and drops your changes.
