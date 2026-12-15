/**
 * Layer: pages > public/Home
 * Purpose: page data for the storefront home
 * Used by: Home.Layout
 * TODO: return a promise once a featured products call exists
 */

import { brandName, brandTagline, cartLines, footerColumns, footerLegal, products } from '@/mocks'
import type { HomeData } from './Home.Types'

export function loadHome(): HomeData {
  return {
    brand: brandName,
    tagline: brandTagline,
    legal: footerLegal,
    columns: footerColumns,
    cartCount: cartLines.length,
    picks: products.slice(0, 4),
  }
}
