/**
 * Layer: pages > customer/Orders/OrderDetails
 * Purpose: load one customer order, status steps and support actions
 * Used by: OrderDetails.Layout
 */

import { addSupportTicket, cancelOrder, getOrder } from "@/services/order";
import { getSiteChrome } from "@/services/site";
import type { OrderRecord } from "@/services/order";
import type { OrderStatus } from "@/types";
import type { OrderDetailsData, OrderStep } from "./OrderDetails.Types";

const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: "Placed",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const STATUS_RANK: Record<OrderStatus, number> = {
  placed: 0,
  packed: 1,
  shipped: 2,
  delivered: 3,
  cancelled: 0,
};

const ORDER_STEPS = [
  { id: "placed", label: "Order placed", rank: 0 },
  { id: "packed", label: "Packed", rank: 1 },
  { id: "shipped", label: "Shipped", rank: 2 },
  { id: "delivered", label: "Delivered", rank: 3 },
];

export const SUPPORT_TOPICS = [
  { value: "delivery", label: "Where is my order?" },
  { value: "return", label: "Return or replace" },
  { value: "payment", label: "Payment issue" },
  { value: "other", label: "Something else" },
];

export function loadOrderDetails(
  orderId: string | undefined,
  customerId: string,
): OrderDetailsData {
  const found = orderId ? getOrder(orderId) : null;
  const order = found && found.customerId === customerId ? found : null;

  const site = getSiteChrome();
  return {
    brand: site.brand,
    tagline: site.tagline,
    legal: site.legal,
    columns: site.columns,
    order,
  };
}

export function isJustPlaced(search?: string) {
  return new URLSearchParams(search ?? "").get("placed") === "1";
}

export function reloadOrder(
  orderId: string,
  customerId: string,
): OrderRecord | null {
  const found = getOrder(orderId);
  return found && found.customerId === customerId ? found : null;
}

export function orderStatusLabel(status: OrderStatus): string {
  return STATUS_LABEL[status];
}

export function buildOrderSteps(order: OrderRecord): OrderStep[] {
  const active = order.status !== "cancelled";
  const rank = STATUS_RANK[order.status];

  return ORDER_STEPS.map((step) => ({
    id: step.id,
    label: step.label,
    done: active && rank >= step.rank,
  }));
}

export function cancelCustomerOrder(orderId: string): OrderRecord {
  return cancelOrder(orderId);
}

export function createSupportTicket(
  orderId: string,
  topic: string,
  message: string,
): OrderRecord {
  return addSupportTicket(orderId, topic, message);
}
