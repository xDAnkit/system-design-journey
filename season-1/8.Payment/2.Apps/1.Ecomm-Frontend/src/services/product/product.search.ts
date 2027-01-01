import Fuse from "fuse.js";
import type { ProductSummary } from "@/types";

const DEFAULT_KEYS = ["name", "brand", "keywords", "category", "tag"];

export interface ProductSearchOptions {
  keys?: string[];
  threshold?: number;
}

/**
 * Fuzzy product search backed by Fuse.js. Empty queries keep the input order.
 */
export function searchProducts(
  products: ProductSummary[],
  query: string,
  options: ProductSearchOptions = {},
): ProductSummary[] {
  const needle = query.trim();
  if (!needle) return products;

  const fuse = new Fuse(products, {
    keys: options.keys ?? DEFAULT_KEYS,
    threshold: options.threshold ?? 0.4,
    ignoreLocation: true,
  });

  return fuse.search(needle).map((result) => result.item);
}
