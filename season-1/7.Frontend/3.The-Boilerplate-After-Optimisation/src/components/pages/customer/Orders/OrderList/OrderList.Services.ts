/**
 * Layer: pages > customer/Orders/OrderList
 * Purpose: customer orders, filter tabs and shell copy
 * Used by: OrderList.Layout
 */

import { listOrdersForCustomer } from "@/services/order";
import { getSiteChrome } from "@/services/site";
import type { OrderRecord } from "@/services/order";
import type { OrderListData } from "./OrderList.Types";

export const ORDER_TABS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

export function loadOrderList(customerId: string): OrderListData {
  const site = getSiteChrome();
  return {
    brand: site.brand,
    tagline: site.tagline,
    legal: site.legal,
    columns: site.columns,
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
