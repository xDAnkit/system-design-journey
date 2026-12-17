/**
 * Layer: pages > customer/Catalog/ProductList
 * Purpose: catalog rows, category counts and shell copy
 * Used by: ProductList.Layout
 */

import {
  brandName,
  brandTagline,
  categories,
  footerColumns,
  footerLegal,
} from "@/mocks";
import { listProducts } from "@/services/product";
import type { CatalogData } from "./ProductList.Types";

export function loadCatalog(): CatalogData {
  const { items } = listProducts();

  return {
    brand: brandName,
    tagline: brandTagline,
    legal: footerLegal,
    columns: footerColumns,
    products: items,
    categories: categories.map((item) => ({
      value: item.id,
      label: item.name,
      count: items.filter((product) => product.category === item.id).length,
    })),
  };
}

export function readCatalogQuery(search?: string) {
  const params = new URLSearchParams(search ?? "");
  return {
    query: params.get("q") ?? "",
    category: params.get("category") ?? "",
  };
}
