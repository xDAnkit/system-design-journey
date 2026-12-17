import type { CartLine } from "@/services/cart";
import type { ProductSummary } from "@/types";

export interface CartContextValue {
  lines: CartLine[];
  itemCount: number;
  addLine: (product: ProductSummary, quantity?: number) => void;
  changeQuantity: (lineId: string, quantity: number) => void;
  removeLine: (lineId: string) => void;
  clearCart: () => void;
}
