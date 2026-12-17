# Template: organism

Path: `src/components/organisms/X/`

Files: `X.Component.tsx`, `X.Styles.module.css`, `X.Types.ts`, `X.Tests.ts`, `index.ts`

Add `X.Service.ts` only when the organism loads its own data.

## X.Types.ts

```ts
export interface XProps {
  title: string
  onSelect?: (id: string) => void
  className?: string
}
```

## X.Component.tsx

```tsx
/**
 * Layer: organisms
 * Purpose: TODO one line
 * Used by: TODO
 * TODO: loading, empty, error states
 */
import { Text } from '@/components/atoms'
import { cx } from '@/utils/ClassNames'
import type { XProps } from './X.Types'
import styles from './X.Styles.module.css'

export function X({ title, onSelect, className }: XProps) {
  return (
    <section className={cx(styles.root, className)} aria-label={title}>
      <Text as="h2">{title}</Text>
      {/* TODO: list of molecules, onSelect wired */}
    </section>
  )
}
```

## X.Service.ts, only if the organism loads data

```ts
/**
 * Data for the X organism.
 * TODO: replace the mock with the service call.
 */
import type { XItem } from './X.Types'

export async function loadX(): Promise<XItem[]> {
  // TODO: return productService.list()
  return []
}
```

## X.Styles.module.css

```css
/* Tokens only. No hex, no magic numbers. */
.root {
  display: block;
  padding-block: var(--space-5);
}
```

## X.Tests.ts

```ts
import { render, screen } from '@testing-library/react'
import { X } from './X.Component'

describe('X', () => {
  it.todo('shows the loading state')
  it.todo('shows the empty state')
  it.todo('shows the error state')
  it.todo('renders items')

  it('renders the title', () => {
    render(<X title="hello" />)
    expect(screen.getByText('hello')).toBeDefined()
  })
})
```

## index.ts

```ts
export { X } from './X.Component'
export type { XProps } from './X.Types'
```

Then add `export * from './X'` to `src/components/organisms/index.ts`.
