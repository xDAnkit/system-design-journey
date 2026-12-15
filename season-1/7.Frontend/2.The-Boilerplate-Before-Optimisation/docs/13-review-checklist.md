# Review checklist

Use this before a merge or before calling a task done.

## Structure

| Check | Fails when |
|---|---|
| layer folder correct | an atom lives in `molecules/` |
| barrel present | folder has no `index.ts` |
| layer barrel updated | new component not exported from `components/<layer>/index.ts` |
| import direction | `atoms/` imports `organisms/` |
| no page to page | `Cart` imports `Checkout` |
| structure script | `pnpm check:structure` exits 1 |

## Naming

| Check | Fails when |
|---|---|
| component suffix | `Button.tsx` |
| styles suffix | `Button.styles.ts` |
| page files | `Signin.Layout.tsx`, not `Signin.tsx` |
| service module | `services/http/http.service.ts` |
| folder casing | `Molecules/` instead of `molecules/` |

## Typing

| Check | Fails when |
|---|---|
| props in types file | inline `{ title: string }` in the component |
| no `any` | `any` in a prop or a return |
| API types local | a service type defined in `types/` |

## Styling

| Check | Fails when |
|---|---|
| no hex | `#1a1a1a` in a `.Styles.module.css` |
| tokens only | `padding: 13px` outside a token |
| dark mode | text invisible in dark |
| focus ring | keyboard focus has no visible outline |

## State

| Check | Fails when |
|---|---|
| state home | an organism holds server data |
| one owner | the same list lives in two slices |
| states covered | loading, empty, error, filled not all handled |

## Accessibility

| Check | Fails when |
|---|---|
| image alt | `<img>` without `alt` |
| icon button | no `aria-label` |
| form label | input without a label |
| keyboard | dialog cannot be closed with `Esc` |

## Tests

| Check | Fails when |
|---|---|
| file exists | folder without `X.Tests.ts` |
| states listed | only the happy path has `it.todo` |
| suite green | `pnpm test` fails |

## Docs

| Check | Fails when |
|---|---|
| registry | new folder has no row in `docs/04-components.md` |
| services | new service has no row in `docs/06-services.md` |
| mocks | new mock has no row in `docs/10-mocks.md` |
| roadmap | a tier 2 folder filled but roadmap not updated |
