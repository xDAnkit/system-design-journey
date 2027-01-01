/**
 * Layer: pages > customer/Catalog/ProductDetails
 * Purpose: product details, related picks and shell copy
 * Used by: ProductDetails.Layout
 */

import { getProduct, listProducts } from "@/services/product";
import { getSiteChrome } from "@/services/site";
import type {
  ProductColorOption,
  ProductDetailsData,
} from "./ProductDetails.Types";

const PRODUCT_COLORS: ProductColorOption[] = [
  { value: "mist", label: "Mist", hex: "#e7edf7" },
  { value: "sand", label: "Sand", hex: "#f2ece4" },
  { value: "sage", label: "Sage", hex: "#eef1e6" },
];

export function loadProductDetails(productId?: string): ProductDetailsData {
  const site = getSiteChrome();
  const product = productId ? getProduct(productId) : null;
  const items = listProducts().items;
  const related = product
    ? items
        .filter(
          (item) =>
            item.category === product.category && item.id !== product.id,
        )
        .slice(0, 4)
    : [];

  return {
    brand: site.brand,
    tagline: site.tagline,
    legal: site.legal,
    columns: site.columns,
    product,
    related,
    colors: PRODUCT_COLORS,
  };
}
