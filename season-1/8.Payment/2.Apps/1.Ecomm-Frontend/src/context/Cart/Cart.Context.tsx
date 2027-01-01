/**
 * Layer: context > Cart
 * Purpose: app wide cart value backed by the mock cart service
 * Used by: App, Header, cart and checkout pages
 */

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/context/Auth";
import { listCartLines, mergeGuestCart, saveCartLines } from "@/services/cart";
import { createId } from "@/utils";
import type { ProductSummary } from "@/types";
import type { CartLine } from "@/services/cart";
import type { CartContextValue } from "./Cart.Types";

const CartContext = createContext<CartContextValue | null>(null);

const DEFAULT_MAX_QUANTITY = 10;

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const ownerId = user?.id ?? "guest";
  const [lines, setLines] = useState<CartLine[]>(() => listCartLines(ownerId));

  useEffect(() => {
    if (user) {
      setLines(mergeGuestCart(user.id));
      return;
    }
    setLines(listCartLines("guest"));
  }, [user]);

  function persist(next: CartLine[]) {
    setLines(next);
    saveCartLines(ownerId, next);
  }

  function addLine(product: ProductSummary, quantity = 1) {
    if (!product.inStock || quantity < 1) return;
    const existing = lines.find((line) => line.product.id === product.id);

    if (existing) {
      persist(
        lines.map((line) =>
          line.id === existing.id
            ? {
                ...line,
                quantity: Math.min(line.quantity + quantity, line.maxQuantity),
              }
            : line,
        ),
      );
      return;
    }

    persist([
      ...lines,
      {
        id: createId("l"),
        product,
        quantity: Math.min(quantity, DEFAULT_MAX_QUANTITY),
        maxQuantity: DEFAULT_MAX_QUANTITY,
      },
    ]);
  }

  function changeQuantity(lineId: string, quantity: number) {
    persist(
      lines.map((line) =>
        line.id === lineId
          ? {
              ...line,
              quantity: Math.min(Math.max(1, quantity), line.maxQuantity),
            }
          : line,
      ),
    );
  }

  function removeLine(lineId: string) {
    persist(lines.filter((line) => line.id !== lineId));
  }

  function clearCart() {
    persist([]);
  }

  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const value: CartContextValue = {
    lines,
    itemCount,
    addLine,
    changeQuantity,
    removeLine,
    clearCart,
  };

  return <CartContext value={value}>{children}</CartContext>;
}

// A context module exports a provider and its hook on purpose.
// oxlint-disable-next-line react/only-export-components
export function useCart(): CartContextValue {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}
