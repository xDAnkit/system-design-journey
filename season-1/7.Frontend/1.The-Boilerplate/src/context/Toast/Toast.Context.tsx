/**
 * Layer: context > Toast
 * Purpose: app wide toast value
 * Used by: TODO wire a parent when the feature lands
 * TODO: add setter and persistence
 */

import { createContext, useContext, useState, type ReactNode } from 'react'
import type { ToastContextValue } from './Toast.Types'

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [value] = useState<ToastContextValue>({ message: null })
  return <ToastContext value={value}>{children}</ToastContext>
}

// A context module exports a provider and its hook on purpose.
// oxlint-disable-next-line react/only-export-components
export function useToast(): ToastContextValue {
  const value = useContext(ToastContext)
  if (!value) throw new Error('useToast must be used inside ToastProvider')
  return value
}
