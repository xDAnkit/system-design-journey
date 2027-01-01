# Template: test

File name: `X.Tests.ts` or `X.Tests.tsx`, next to the target.

Setup is `src/test/setup.ts`. The render helper is `src/test/render.tsx`, which wraps providers.

## Component

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { X } from './X.Component'

describe('X', () => {
  it.todo('renders the default state')
  it.todo('renders the disabled state')
  it.todo('calls onAction on click')
  it.todo('is reachable by keyboard')
})
```

## Page

```tsx
import { renderWithProviders } from '@/test/render'
import { X } from './X.Layout'

describe('X page', () => {
  it.todo('shows the loading state')
  it.todo('shows the empty state')
  it.todo('shows the error state')
  it.todo('renders data')
})
```

## Service

```ts
import { listX } from './x.service'

describe('x.service', () => {
  it.todo('returns a typed page')
  it.todo('maps the API shape to the app shape')
  it.todo('throws a typed error on failure')
})
```

## Rule

It is acceptable to merge a skeleton folder with `it.todo` only. Real assertions are added in the phase where the component is wired. A test file must exist for every component folder.
