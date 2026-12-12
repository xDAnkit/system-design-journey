/**
 * Layer: pages > customer/Catalog/ProductList
 * Purpose: catalog rows, category counts and shell copy
 * Used by: ProductList.Layout
 * TODO: accept filter params here once the catalog API exists
 */

import {
  brandName,
  brandTagline,
  cartLines,
  categories,
  footerColumns,
  footerLegal,
  products,
} from '@/mocks'
import type { CatalogData } from './ProductList.Types'

export function loadCatalog(): CatalogData {
  return {
    brand: brandName,
    tagline: brandTagline,
    legal: footerLegal,
    columns: footerColumns,
    cartCount: cartLines.length,
    products,
    categories: categories.map((item) => ({
      value: item.id,
      label: item.name,
      count: item.count,
    })),
  }
}
