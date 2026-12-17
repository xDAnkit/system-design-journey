/**
 * Layer: pages > customer/Checkout
 * Purpose: address book, order totals and placing the order
 * Used by: Checkout.Layout
 */

import { saveAddress, listAddresses } from "@/services/address";
import { placeOrder } from "@/services/order";
import { getSiteChrome } from "@/services/site";
import type { AddressSummary } from "@/types";
import type { CartLine } from "@/services/cart";
import type { AddressFormValues } from "@/components/organisms";
import type { CheckoutData, CheckoutSummary } from "./Checkout.Types";

const FREE_SHIPPING_FROM = 4999;
const SHIPPING_FEE = 79;
const FLAT_DISCOUNT = 500;
const DISCOUNT_FROM = 5000;
const TAX_RATE = 0.05;

export function loadCheckout(): CheckoutData {
  const site = getSiteChrome();
  return {
    brand: site.brand,
    tagline: site.tagline,
    legal: site.legal,
    columns: site.columns,
  };
}

export function loadAddresses(userId: string): AddressSummary[] {
  return listAddresses(userId);
}

export function validateAddress(values: AddressFormValues): string | null {
  if (values.label.trim().length < 2)
    return "Add a short label like Home or Office.";
  if (values.line1.trim().length < 5) return "Enter the full street address.";
  if (values.city.trim().length < 2) return "Enter the city.";
  if (values.state.trim().length < 2) return "Enter the state.";
  if (!/^\d{6}$/.test(values.pincode.trim())) return "Enter a 6 digit pincode.";
  const digits = values.phone.replace(/\D/g, "");
  if (digits.length < 10) return "Enter a valid phone number.";
  return null;
}

export function createAddress(
  userId: string,
  values: AddressFormValues,
): AddressSummary {
  return saveAddress(userId, {
    label: values.label.trim(),
    line1: values.line1.trim(),
    city: values.city.trim(),
    state: values.state.trim(),
    pincode: values.pincode.trim(),
    phone: values.phone.trim(),
  });
}

export function buildSummary(lines: CartLine[]): CheckoutSummary {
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

export function submitOrder(input: {
  userId: string;
  userName: string;
  lines: CartLine[];
  address: AddressSummary;
  paymentMethod: string;
}) {
  const orderLines = input.lines.map((line) => ({
    productId: line.product.id,
    name: line.product.name,
    brand: line.product.brand,
    image: line.product.image,
    quantity: line.quantity,
    price: line.product.price,
  }));

  return placeOrder({
    customerId: input.userId,
    customerName: input.userName,
    lines: orderLines,
    address: input.address,
    paymentMethod: input.paymentMethod,
  });
}
