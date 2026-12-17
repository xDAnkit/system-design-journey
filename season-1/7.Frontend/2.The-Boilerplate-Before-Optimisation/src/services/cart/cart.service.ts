import { cartLines } from "@/mocks";
import { readStorage, removeStorage, writeStorage } from "@/services/storage";
import type { CartLine } from "./cart.types";

/**
 * Mock cart backed by local storage, kept per signed in user or guest.
 */
function keyFor(ownerId: string) {
  return `shopfront.cart.${ownerId || "guest"}`;
}

function readCart(ownerId: string): CartLine[] | null {
  const raw = readStorage(keyFor(ownerId));
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as CartLine[];
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function listCartLines(ownerId: string): CartLine[] {
  const stored = readCart(ownerId);
  if (stored) return stored;
  if (ownerId === "u1") return cartLines.map((line) => ({ ...line }));
  return [];
}

export function saveCartLines(ownerId: string, lines: CartLine[]): void {
  writeStorage(keyFor(ownerId), JSON.stringify(lines));
}

export function mergeGuestCart(userId: string): CartLine[] {
  const guest = readCart("guest") ?? [];
  const own = listCartLines(userId);
  if (guest.length === 0) return own;

  const merged = own.map((line) => ({ ...line }));
  for (const guestLine of guest) {
    const existing = merged.find(
      (line) => line.product.id === guestLine.product.id,
    );
    if (existing) {
      existing.quantity = Math.min(
        existing.quantity + guestLine.quantity,
        Math.max(existing.maxQuantity, guestLine.maxQuantity),
      );
    } else {
      merged.push({ ...guestLine });
    }
  }

  saveCartLines(userId, merged);
  removeStorage(keyFor("guest"));
  return merged;
}
