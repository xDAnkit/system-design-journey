# Template: atom

Path: `src/components/atoms/X/`

Files: `X.Component.tsx`, `X.Styles.module.css`, `X.Types.ts`, `X.Tests.ts`, `index.ts`

## X.Types.ts

```ts
import type { ReactNode } from 'react'

export interface XProps {
  children?: ReactNode
  className?: string
}
```

## X.Component.tsx

```tsx
/**
 * Layer: atoms
 * Purpose: TODO one line
 * Used by: TODO
 * TODO: variants, sizes, states
 */
import { cx } from '@/utils/ClassNames'
import type { XProps } from './X.Types'
import styles from './X.Styles.module.css'

export function X({ children, className }: XProps) {
  return <span className={cx(styles.root, className)}>{children}</span>
}
```

## X.Styles.module.css

```css
/* Tokens only. No hex, no magic numbers. */
.root {
  display: inline-flex;
  gap: var(--space-1);
}
```

## X.Tests.ts

```ts
import { render, screen } from '@testing-library/react'
import { X } from './X.Component'

describe('X', () => {
  it.todo('renders children')

  it('renders a node', () => {
    render(<X>hello</X>)
    expect(screen.getByText('hello')).toBeDefined()
  })
})
```

## index.ts

```ts
export { X } from './X.Component'
export type { XProps } from './X.Types'
```

Then add `export * from './X'` to `src/components/atoms/index.ts`.
