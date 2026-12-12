# Template: molecule

Path: `src/components/molecules/X/`

Files: `X.Component.tsx`, `X.Styles.module.css`, `X.Types.ts`, `X.Tests.ts`, `index.ts`

A molecule combines atoms. It never calls a service and never reads the store.

## X.Types.ts

```ts
import type { ReactNode } from 'react'

export type XVariant = 'primary' | 'ghost'

export interface XProps {
  children?: ReactNode
  variant?: XVariant
  disabled?: boolean
  onAction?: () => void
  className?: string
}
```

## X.Component.tsx

```tsx
/**
 * Layer: molecules
 * Purpose: TODO one line
 * Used by: TODO
 * TODO: variants, sizes, loading, disabled
 */
import { Text } from '@/components/atoms'
import { cx } from '@/utils/ClassNames'
import type { XProps } from './X.Types'
import styles from './X.Styles.module.css'

export function X({ children, disabled, onAction, className }: XProps) {
  return (
    <button type="button" className={cx(styles.root, className)} disabled={disabled} onClick={onAction}>
      <Text>{children}</Text>
    </button>
  )
}
```

## X.Styles.module.css

```css
/* Tokens only. No hex, no magic numbers. */
.root {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
```

## X.Tests.ts

```ts
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { X } from './X.Component'

describe('X', () => {
  it.todo('fires onAction on click')
  it.todo('does not fire when disabled')

  it('renders children', () => {
    render(<X>ok</X>)
    expect(screen.getByText('ok')).toBeDefined()
  })
})
```

## index.ts

```ts
export { X } from './X.Component'
export type { XProps, XVariant } from './X.Types'
```

Then add `export * from './X'` to `src/components/molecules/index.ts`.
