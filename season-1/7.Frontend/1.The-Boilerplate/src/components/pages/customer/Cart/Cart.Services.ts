/**
 * Layer: pages > customer/Cart
 * Purpose: cart lines and shell copy for the cart page
 * Used by: Cart.Layout
 * TODO: read from a cart store and return a promise
 */

import { brandName, brandTagline, cartLines, footerColumns, footerLegal } from '@/mocks'
import type { CartData } from './Cart.Types'

export function loadCart(): CartData {
  return {
    brand: brandName,
    tagline: brandTagline,
    legal: footerLegal,
    columns: footerColumns,
    lines: cartLines,
  }
}
