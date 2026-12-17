/**
 * Layer: pages > admin/Dashboard
 * Purpose: live store numbers and the newest orders for the admin home
 * Used by: Dashboard.Layout
 */

import { listOrders } from "@/services/order";
import { listProducts } from "@/services/product";
import { listUsers } from "@/services/user";
import { formatCurrency } from "@/utils";
import type { DashboardData } from "./Dashboard.Types";

export function loadDashboard(): DashboardData {
  const orders = listOrders();
  const products = listProducts().items;
  const customers = listUsers().filter((user) => user.role === "customer");
  const paid = orders.filter((order) => order.status !== "cancelled");
  const revenue = paid.reduce((sum, order) => sum + order.total, 0);
  const active = orders.filter(
    (order) => order.status !== "delivered" && order.status !== "cancelled",
  ).length;

  return {
    stats: [
      {
        id: "revenue",
        label: "Revenue",
        value: formatCurrency(revenue),
        delta: 0,
        hint: "All paid orders",
      },
      {
        id: "orders",
        label: "Orders",
        value: String(orders.length),
        delta: 0,
        hint: "In the order book",
      },
      {
        id: "customers",
        label: "Customers",
        value: String(customers.length),
        delta: 0,
        hint: "Customer accounts",
      },
      {
        id: "active",
        label: "Active orders",
        value: String(active),
        delta: 0,
        hint: "Waiting to be delivered",
      },
      {
        id: "products",
        label: "Products",
        value: String(products.length),
        delta: 0,
        hint: "Listed in catalog",
      },
    ],
    orders: orders.slice(0, 6),
  };
}
