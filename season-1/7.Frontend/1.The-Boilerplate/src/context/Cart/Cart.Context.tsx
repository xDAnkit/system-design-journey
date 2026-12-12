/**
 * Layer: context > Cart
 * Purpose: app wide cart value
 * Used by: TODO wire a parent when the feature lands
 * TODO: add setter and persistence
 */

import { createContext, useContext, useState, type ReactNode } from 'react'
import type { CartContextValue } from './Cart.Types'

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [value] = useState<CartContextValue>({ itemCount: 0 })
  return <CartContext value={value}>{children}</CartContext>
}

// A context module exports a provider and its hook on purpose.
// oxlint-disable-next-line react/only-export-components
export function useCart(): CartContextValue {
  const value = useContext(CartContext)
  if (!value) throw new Error('useCart must be used inside CartProvider')
  return value
}
