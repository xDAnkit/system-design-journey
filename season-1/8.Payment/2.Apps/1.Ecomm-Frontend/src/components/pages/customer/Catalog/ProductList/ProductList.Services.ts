/**
 * Layer: pages > customer/Catalog/ProductList
 * Purpose: catalog rows, category counts and shell copy
 * Used by: ProductList.Layout
 */

import { listCategories, listProducts } from "@/services/product";
import { getSiteChrome } from "@/services/site";
import type { CatalogData } from "./ProductList.Types";

export function loadCatalog(): CatalogData {
  const { items } = listProducts();
  const site = getSiteChrome();

  return {
    brand: site.brand,
    tagline: site.tagline,
    legal: site.legal,
    columns: site.columns,
    products: items,
    categories: listCategories().map((item) => ({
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
