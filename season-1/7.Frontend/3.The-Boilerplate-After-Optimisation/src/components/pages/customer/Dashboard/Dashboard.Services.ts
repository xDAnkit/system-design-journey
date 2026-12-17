/**
 * Layer: pages > customer/Dashboard
 * Purpose: customer order summary, stats and recent orders
 * Used by: Dashboard.Layout
 */

import { listOrdersForCustomer } from "@/services/order";
import { getSiteChrome } from "@/services/site";
import { formatCurrency } from "@/utils";
import type { DashboardData } from "./Dashboard.Types";

export function loadCustomerDashboard(customerId: string): DashboardData {
  const orders = listOrdersForCustomer(customerId);
  const active = orders.filter(
    (order) =>
      order.status === "placed" ||
      order.status === "packed" ||
      order.status === "shipped",
  );
  const delivered = orders.filter((order) => order.status === "delivered");
  const spent = orders
    .filter((order) => order.status !== "cancelled")
    .reduce((sum, order) => sum + order.total, 0);

  return {
    brand: getSiteChrome().brand,
    tagline: getSiteChrome().tagline,
    legal: getSiteChrome().legal,
    columns: getSiteChrome().columns,
    stats: [
      {
        id: "orders",
        label: "Orders placed",
        value: String(orders.length),
        delta: 0,
        hint: "lifetime",
      },
      {
        id: "transit",
        label: "In transit",
        value: String(active.length),
        delta: 0,
        hint: "on the way",
      },
      {
        id: "delivered",
        label: "Delivered",
        value: String(delivered.length),
        delta: 0,
        hint: "completed",
      },
      {
        id: "spent",
        label: "Total spent",
        value: formatCurrency(spent),
        delta: 0,
        hint: "excluding cancelled",
      },
    ],
    recentOrders: orders.slice(0, 3),
    totalOrders: orders.length,
  };
}
