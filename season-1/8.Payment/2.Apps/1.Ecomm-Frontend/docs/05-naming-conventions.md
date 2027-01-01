# Naming conventions

One table. No exceptions.

## Files

| Kind | Pattern | Example |
|---|---|---|
| Component | `X.Component.tsx` | `Button.Component.tsx` |
| Styles | `X.Styles.module.css` | `Button.Styles.module.css` |
| Types | `X.Types.ts` | `Button.Types.ts` |
| Tests | `X.Tests.ts` | `Button.Tests.ts` |
| Organism data | `X.Service.ts` | `HeroBanner.Service.ts` |
| Page data | `X.Services.ts` | `Signin.Services.ts` |
| Page shell | `X.Layout.tsx` | `Signin.Layout.tsx` |
| Page state | `X.Slice.ts` | `Signin.Slice.ts` |
| Page side effect | `X.Saga.ts` | `Signin.Saga.ts` |
| Util | `X.Utils.ts` | `Date.Utils.ts` |
| Util config | `X.Config.ts` | `Date.Config.ts` |
| Barrel | `index.ts` | `molecules/index.ts` |
| Service module | lowercase dotted | `services/http/http.service.ts` |
| Service types | lowercase dotted | `services/http/http.types.ts` |
| Service mapper | lowercase dotted | `services/product/product.mapper.ts` |
| Hook file | `useX.ts` inside `useX/` | `hooks/useRBAC/useRBAC.ts` |
| Mock | lowercase dotted | `mocks/products.mock.ts` |

## Folders

| Where | Casing | Example |
|---|---|---|
| Layer folders | lowercase | `atoms`, `organisms`, `pages` |
| Component folders | PascalCase | `Button`, `ProductCard` |
| Page area folders | lowercase | `customer`, `admin`, `seller` |
| Service folders | lowercase | `services/product` |
| Util folders | lowercase | `utils/date` |

The drawing shows `Molecules`, `Organisms`, `Templates`, `Pages` with a capital first letter. The code uses lowercase, as above.

## Why the suffixes exist

| Suffix | Reason |
|---|---|
| `.Component` | the file that renders |
| `.Styles` | styles can be swapped without touching markup |
| `.Types` | props are readable without opening the component |
| `.Tests` | a test sits next to its target |
| `.Service` | makes the data call obvious in a tree view |
| `.Slice` and `.Saga` | state and effect are separate |

## Anti patterns

| Wrong | Right |
|---|---|
| `Button.tsx` | `Button.Component.tsx` |
| `button.styles.ts` | `Button.Styles.module.css` |
| `components/button/index.tsx` | `components/molecules/Button/index.ts` |
| `services/HttpService.ts` | `services/http/http.service.ts` |
| `hooks/useRBAC.ts` | `hooks/useRBAC/useRBAC.ts` |
| `pages/Signin/Signin.tsx` | `pages/customer/account/Signin/Signin.Layout.tsx` |
| `CartPage.Component.tsx` | `Cart.Layout.tsx` |

## Imports

| Rule | Example |
|---|---|
| App alias, not deep relative paths | `import { Button } from '@/components/molecules'` |
| Layer barrel for cross layer use | `@/components/atoms` |
| Relative only inside one component folder | `./Button.Types` |
| Type only imports marked | `import type { ButtonProps } from './Button.Types'` |
