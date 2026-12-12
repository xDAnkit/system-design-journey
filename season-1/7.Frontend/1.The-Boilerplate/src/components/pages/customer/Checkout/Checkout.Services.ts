/**
 * Layer: pages > customer/Checkout
 * Purpose: saved addresses, cart lines and shell copy
 * Used by: Checkout.Layout
 * TODO: return a promise and accept a selected address id
 */

import {
  addresses,
  brandName,
  brandTagline,
  cartLines,
  footerColumns,
  footerLegal,
} from '@/mocks'
import type { CheckoutData } from './Checkout.Types'

export function loadCheckout(): CheckoutData {
  return {
    brand: brandName,
    tagline: brandTagline,
    legal: footerLegal,
    columns: footerColumns,
    addresses,
    lines: cartLines,
  }
}
