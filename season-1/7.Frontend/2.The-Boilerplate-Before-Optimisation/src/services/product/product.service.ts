import { findProduct, products } from "@/mocks";
import type { ProductPage } from "./product.types";

/**
 * Mock product reads, replaced by the catalog API later.
 */
export function listProducts(): ProductPage {
  return { items: products, totalCount: products.length };
}

export function getProduct(id: string) {
  return findProduct(id) ?? null;
}
