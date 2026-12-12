/**
 * Layer: context > Auth
 * Purpose: app wide auth value
 * Used by: TODO wire a parent when the feature lands
 * TODO: add setter and persistence
 */

import { createContext, useContext, useState, type ReactNode } from 'react'
import type { AuthContextValue } from './Auth.Types'

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [value] = useState<AuthContextValue>({ user: null })
  return <AuthContext value={value}>{children}</AuthContext>
}

// A context module exports a provider and its hook on purpose.
// oxlint-disable-next-line react/only-export-components
export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
