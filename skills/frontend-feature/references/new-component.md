# New component

Applies to atom, molecule and organism.

## File set

```
Layer/X/
├── X.Component.tsx
├── X.Styles.module.css
├── X.Types.ts
├── X.Tests.ts
└── index.ts
```

Organisms that fetch data add `X.Service.ts`.

## 1. Types first

```ts
// X.Types.ts
export interface XProps {
  children?: React.ReactNode
  className?: string
}
```

## 2. Component

```tsx
/**
 * Layer: molecules
 * Purpose: one line
 * Used by: Signin, CartDrawer
 * TODO: variants, sizes, states
 */
import { cx } from '@/utils/ClassNames'
import type { XProps } from './X.Types'
import styles from './X.Styles.module.css'

export function X({ children, className }: XProps) {
  return <div className={cx(styles.root, className)}>{children}</div>
}
```

Rules:

- markup only
- no axios, no localStorage, no business rules
- props come from `X.Types.ts`
- strings come from the i18n key layer

## 3. Styles

CSS Modules. Token values only. No hex, no magic numbers.

```css
/* X.Styles.module.css */
.root {
  display: flex;
  gap: var(--space-2);
}
```

## 4. Barrel

```ts
// index.ts
export { X } from './X.Component'
export type { XProps } from './X.Types'
```

Add the export to the layer barrel too, for example `components/molecules/index.ts`.

## 5. Test

```ts
// X.Tests.ts
describe('X', () => {
  it.todo('renders children')
})
```

## 6. Register

Add one row to `docs/04-components.md`:

```
| molecule | X | one line purpose | atoms only | Signin | skeleton |
```

Status values: `skeleton`, `styled`, `wired`, `done`.

## Before finishing

- [ ] folder name is PascalCase and matches the file prefix
- [ ] five files present, barrel exports both component and props
- [ ] layer barrel updated
- [ ] no import from a layer on the right
- [ ] registry row added
