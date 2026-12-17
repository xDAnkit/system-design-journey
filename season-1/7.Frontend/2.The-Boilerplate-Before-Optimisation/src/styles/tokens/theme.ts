import { colors } from "./colors";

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
    accent: colors.accent,
  },
  dark: {
    text: "#f2f8f3",
    textMuted: "#b4c6b8",
    background: "#0d1711",
    backgroundAlt: "#132218",
    border: "#294233",
    brand: "#4ade80",
    accent: "#f8cb46",
  },
} as const;
