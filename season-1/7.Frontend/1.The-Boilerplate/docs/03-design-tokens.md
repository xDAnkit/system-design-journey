# Design tokens

Tokens are the only place a raw value lives. A component asks for a token, never for a number.

## Files

| File | Holds |
|---|---|
| `src/styles/tokens/colors.ts` | brand, text, line, surface, state colors |
| `src/styles/tokens/theme.ts` | light and dark maps built from colors |
| `src/styles/tokens/spacing.ts` | spacing scale, `1` is 4px |
| `src/styles/tokens/typography.ts` | family, size, weight, line height |
| `src/styles/tokens/radius.ts` | corner sizes |
| `src/styles/tokens/shadow.ts` | elevation levels |
| `src/styles/tokens/breakpoints.ts` | mobile, tablet, desktop widths |
| `src/styles/tokens/zIndex.ts` | stacking order |
| `src/styles/tokens/index.ts` | one import point |

`src/styles/globals.css` turns the light and dark maps into CSS variables.

## Variable groups

| Prefix | Examples |
|---|---|
| `--color-` | `--color-text`, `--color-brand`, `--color-success`, `--color-on-brand` |
| `--space-` | `--space-1` to `--space-8` |
| `--radius-` | `--radius-sm`, `--radius-md`, `--radius-pill` |
| `--shadow-` | `--shadow-sm` to `--shadow-lg` |
| `--font-` | `--font-body`, `--font-heading`, `--font-mono` |
| `--text-` | `--text-xs` to `--text-xxl` |
| `--weight-`, `--line-` | `--weight-medium`, `--line-tight` |
| `--z-` | `--z-modal`, `--z-toast` |

## How a component reads a token

A `X.Styles.module.css` file uses the variable:

```css
.root {
  padding: var(--space-4);
  color: var(--color-text);
  border: 1px solid var(--color-border);
}
```

The token objects in `src/styles/tokens` stay the source. A TypeScript file imports them only when a value is computed, for example a chart width:

```ts
import { spacing } from '@/styles/tokens'

const barWidth = spacing[6]
```

## Theme switch

The theme is chosen by the `data-theme` attribute on the root element.

| Value | Result |
|---|---|
| absent or `light` | light variables |
| `dark` | dark variables |

`src/context/Theme` owns the value. Nothing else sets the attribute.

## Hard rules

| Rule | Why |
|---|---|
| No hex in `X.Styles.module.css` | `pnpm check:structure` fails on it |
| No magic numbers for spacing | use `spacing`, so the scale stays honest |
| No new color without a token | one token change updates the whole app |
| Inline `style` only for a runtime value | a width from data cannot live in a class |
| A component never imports `globals.css` | only `src/index.css` imports it |

## Add a token

1. Add the value to the matching file in `src/styles/tokens`.
2. Export it from `src/styles/tokens/index.ts`.
3. If it must react to the theme, add a CSS variable in `globals.css` for both themes.
4. Run `pnpm check:structure`.
