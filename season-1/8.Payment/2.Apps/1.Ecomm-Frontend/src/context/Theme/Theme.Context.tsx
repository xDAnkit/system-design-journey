/**
 * Layer: context > Theme
 * Purpose: app wide theme value
 * Used by: TODO wire a parent when the feature lands
 * TODO: add setter and persistence
 */

import { createContext, useContext, useState, type ReactNode } from 'react'
import type { ThemeContextValue } from './Theme.Types'

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [value] = useState<ThemeContextValue>({ theme: 'light' })
  return <ThemeContext value={value}>{children}</ThemeContext>
}

// A context module exports a provider and its hook on purpose.
// oxlint-disable-next-line react/only-export-components
export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext)
  if (!value) throw new Error('useTheme must be used inside ThemeProvider')
  return value
}
