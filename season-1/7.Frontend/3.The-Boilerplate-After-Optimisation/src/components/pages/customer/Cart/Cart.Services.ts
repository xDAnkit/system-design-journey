/**
 * Layer: pages > customer/Cart
 * Purpose: cart totals and shell copy for the cart page
 * Used by: Cart.Layout
 */

import type { CartLine } from "@/services/cart";
import { getSiteChrome } from "@/services/site";
import type { CartData, CartTotals } from "./Cart.Types";

const FREE_SHIPPING_FROM = 4999;
const SHIPPING_FEE = 79;
const FLAT_DISCOUNT = 500;
const DISCOUNT_FROM = 5000;
const TAX_RATE = 0.05;

export function loadCart(): CartData {
  const site = getSiteChrome();
  return {
    brand: site.brand,
    tagline: site.tagline,
    legal: site.legal,
    columns: site.columns,
  };
}

export function calculateTotals(lines: CartLine[]): CartTotals {
  const itemsTotal = lines.reduce(
    (sum, line) => sum + line.product.price * line.quantity,
    0,
  );
  const discount = itemsTotal >= DISCOUNT_FROM ? FLAT_DISCOUNT : 0;
  const shipping =
    itemsTotal === 0 || itemsTotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  const tax = Math.round(itemsTotal * TAX_RATE);

  return {
    itemsTotal,
    discount,
    shipping,
    tax,
    total: itemsTotal - discount + shipping + tax,
  };
}
