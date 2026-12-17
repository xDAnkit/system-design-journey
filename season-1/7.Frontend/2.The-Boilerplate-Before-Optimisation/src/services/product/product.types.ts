import type { ProductSummary } from "@/types";

export type Product = ProductSummary;

export interface ProductPage {
  items: ProductSummary[];
  totalCount: number;
}
