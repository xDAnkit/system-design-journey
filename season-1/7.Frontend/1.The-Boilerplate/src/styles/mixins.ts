/**
 * CSS snippets for stylesheets. Style objects use tokens directly.
 */
export const media = {
  mobile: '@media (max-width: 640px)',
  tablet: '@media (max-width: 1024px)',
} as const

export const focusRing = {
  outline: '2px solid currentColor',
  outlineOffset: 2,
} as const
