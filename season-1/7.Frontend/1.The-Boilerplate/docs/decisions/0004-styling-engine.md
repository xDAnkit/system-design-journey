# 0004 Styling engine

Status: Accepted
Date: 2026-12-12

## Context

Every component owns its styles in a file next to it. The app needs hover, focus, disabled, media queries and a dark theme. It must also stay cheap at runtime and easy for a new person or an agent to copy.

## Decision

CSS Modules, file name `X.Styles.module.css`, imported as a default object.

```tsx
import { cx } from '@/utils/ClassNames'
import styles from './Button.Styles.module.css'

export function Button({ children, className }: ButtonProps) {
  return <span className={cx(styles.root, className)}>{children}</span>
}
```

```css
.root {
  display: inline-flex;
  gap: var(--space-2);
  color: var(--color-text);
}

.root:hover {
  color: var(--color-brand);
}
```

| Part | Rule |
|---|---|
| file name | `X.Styles.module.css`, same prefix as the folder |
| class names | camelCase inside the file, `root` is the outer element |
| values | CSS variables from `globals.css`, or numbers from a token |
| hex | never in a `.Styles.module.css`, `pnpm check:structure` fails |
| composition | `cx` from `@/utils/ClassNames`, never string concatenation |
| global css | only `src/styles/globals.css` and `src/index.css` |

## Why this over the others

| Option | Why not now |
|---|---|
| typed style objects | no hover, focus, media query or pseudo element. Does not scale past a button |
| Tailwind v4 | fast to write, but `.Styles` layer dies, JSX fills with class strings, and the design system stops being visible in one file |
| styled-components | runtime cost, extra provider, class generation on every render |
| vanilla-extract | good, but adds a build plugin before the app has its first page |

## Consequences

| Good | Cost |
|---|---|
| real CSS: hover, focus, media, animation | no TS type check on class names |
| zero runtime, Vite handles it | one extra file per component |
| scoped hashed names, no collisions | reading a class in devtools gives a hash |
| dark theme through `data-theme` and variables | theme values live in two files, tokens and globals |

## Revisit when

| Signal | Then |
|---|---|
| a value must come from JS at runtime, like a chart height | keep it in `style` for that one element only |
| the same 4 declaration block repeats in 10 files | add a mixin class in `src/styles`, not a component |
| a design token needs a variant per component | add the variable in `globals.css`, do not copy the value |
