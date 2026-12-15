import { colors } from './colors'

/**
 * Theme values are written to CSS variables in globals.css.
 * Components read var names, never raw hex.
 */
export const theme = {
  light: {
    text: colors.ink,
    textMuted: colors.inkMuted,
    background: colors.surface,
    backgroundAlt: colors.surfaceAlt,
    border: colors.line,
    brand: colors.brand,
  },
  dark: {
    text: '#f8fafc',
    textMuted: '#cbd5e1',
    background: '#0f172a',
    backgroundAlt: '#1e293b',
    border: '#334155',
    brand: colors.brandStrong,
  },
} as const
