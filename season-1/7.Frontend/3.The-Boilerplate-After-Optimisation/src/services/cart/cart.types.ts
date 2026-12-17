import type { ProductSummary } from "@/types";

export interface CartLine {
  id: string;
  product: ProductSummary;
  quantity: number;
  maxQuantity: number;
}
