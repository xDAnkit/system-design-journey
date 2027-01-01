/**
 * Layer: pages > seller/Products
 * Purpose: seller catalog rows with search and stock filter
 * Used by: Products.Layout
 */

import { listProducts, searchProducts } from "@/services/product";
import type { ProductCategory, ProductSummary, ProductTag } from "@/types";
import type { SellerProductsData } from "./Products.Types";

export type StockFilter = "all" | "in" | "out";

export const STOCK_OPTIONS: { value: StockFilter; label: string }[] = [
  { value: "all", label: "All stock" },
  { value: "in", label: "In stock" },
  { value: "out", label: "Sold out" },
];

export const CATEGORY_LABEL: Record<ProductCategory, string> = {
  electronics: "Electronics",
  fashion: "Fashion",
  home: "Home",
  beauty: "Beauty",
  grocery: "Grocery",
};

export const TAG_LABEL: Record<ProductTag, string> = {
  new: "New",
  bestseller: "Bestseller",
  limited: "Limited",
};

export function loadSellerProducts(sellerName: string): SellerProductsData {
  const products = listProducts().items.filter(
    (product) => product.brand === sellerName,
  );
  return { products };
}

export function filterSellerProducts(
  products: ProductSummary[],
  query: string,
  stock: StockFilter,
): ProductSummary[] {
  const inStock = products.filter((product) => {
    if (stock === "in" && !product.inStock) return false;
    if (stock === "out" && product.inStock) return false;
    return true;
  });

  return searchProducts(inStock, query, {
    keys: ["name", "id", "brand", "keywords", "category", "tag"],
  });
}
