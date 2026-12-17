/**
 * Layer: pages > admin/Products
 * Purpose: page level data for catalog list with filters
 * Used by: Products.Layout
 */

import { listProducts, searchProducts } from "@/services/product";
import type { ProductCategory, ProductSummary } from "@/types";
import type { AdminProductsData } from "./Products.Types";

export function loadAdminProducts(): AdminProductsData {
  const page = listProducts();
  return { items: page.items, totalCount: page.totalCount };
}

export function filterProducts(
  items: ProductSummary[],
  query: string,
  category: ProductCategory | "all",
): ProductSummary[] {
  const inCategory =
    category === "all"
      ? items
      : items.filter((item) => item.category === category);

  return searchProducts(inCategory, query, {
    keys: ["name", "brand", "id", "keywords", "category", "tag"],
  });
}

export const CATEGORY_OPTIONS: {
  value: ProductCategory | "all";
  label: string;
}[] = [
  { value: "all", label: "All categories" },
  { value: "electronics", label: "Electronics" },
  { value: "fashion", label: "Fashion" },
  { value: "home", label: "Home" },
  { value: "beauty", label: "Beauty" },
  { value: "grocery", label: "Grocery" },
];

export const CATEGORY_LABEL: Record<ProductCategory, string> = {
  electronics: "Electronics",
  fashion: "Fashion",
  home: "Home",
  beauty: "Beauty",
  grocery: "Grocery",
};
