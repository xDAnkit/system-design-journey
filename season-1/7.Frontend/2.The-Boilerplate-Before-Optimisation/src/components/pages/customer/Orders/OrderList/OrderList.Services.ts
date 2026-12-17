/**
 * Layer: pages > customer/Orders/OrderList
 * Purpose: customer orders, filter tabs and shell copy
 * Used by: OrderList.Layout
 */

import { brandName, brandTagline, footerColumns, footerLegal } from "@/mocks";
import { listOrdersForCustomer } from "@/services/order";
import type { OrderRecord } from "@/services/order";
import type { OrderListData } from "./OrderList.Types";

export const ORDER_TABS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

export function loadOrderList(customerId: string): OrderListData {
  return {
    brand: brandName,
    tagline: brandTagline,
    legal: footerLegal,
    columns: footerColumns,
    orders: listOrdersForCustomer(customerId),
  };
}

export function filterOrders(
  orders: OrderRecord[],
  tab: string,
): OrderRecord[] {
  if (tab === "active") {
    return orders.filter(
      (order) =>
        order.status === "placed" ||
        order.status === "packed" ||
        order.status === "shipped",
    );
  }
  if (tab === "delivered")
    return orders.filter((order) => order.status === "delivered");
  if (tab === "cancelled")
    return orders.filter((order) => order.status === "cancelled");
  return orders;
}
