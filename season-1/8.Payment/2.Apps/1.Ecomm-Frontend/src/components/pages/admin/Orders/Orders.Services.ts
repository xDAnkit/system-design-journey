/**
 * Layer: pages > admin/Orders
 * Purpose: order feed, status updates and filters
 * Used by: Orders.Layout
 */

import { listOrders, updateOrderStatus } from "@/services/order";
import type { OrderRecord } from "@/services/order";
import type { OrderStatus } from "@/types";
import type { AdminOrdersData } from "./Orders.Types";

export const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: "Placed",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const STATUS_OPTIONS = (Object.keys(STATUS_LABEL) as OrderStatus[]).map(
  (status) => ({
    value: status,
    label: STATUS_LABEL[status],
  }),
);

export function loadAdminOrders(): AdminOrdersData {
  return { orders: listOrders() };
}

export function setOrderStatus(
  orderId: string,
  status: OrderStatus,
): OrderRecord[] {
  updateOrderStatus(orderId, status);
  return listOrders();
}

export function filterOrders(
  orders: OrderRecord[],
  query: string,
  status: OrderStatus | "all",
): OrderRecord[] {
  const needle = query.trim().toLowerCase();

  return orders.filter((order) => {
    if (status !== "all" && order.status !== status) return false;
    if (!needle) return true;
    return (
      order.id.toLowerCase().includes(needle) ||
      order.customer.toLowerCase().includes(needle)
    );
  });
}

export const STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All statuses" },
  ...STATUS_OPTIONS,
];
