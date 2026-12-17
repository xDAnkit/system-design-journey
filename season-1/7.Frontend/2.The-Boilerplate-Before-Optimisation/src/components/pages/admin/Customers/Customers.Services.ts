/**
 * Layer: pages > admin/Customers
 * Purpose: account list with order counts and spend
 * Used by: Customers.Layout
 */

import { listOrders } from "@/services/order";
import { listUsers } from "@/services/user";
import type { UserRole } from "@/types";
import type { AdminCustomersData, CustomerRow } from "./Customers.Types";

export const ROLE_LABEL: Record<UserRole, string> = {
  customer: "Customer",
  admin: "Admin",
  seller: "Seller",
};

export function loadAdminCustomers(): AdminCustomersData {
  const orders = listOrders();
  const customers: CustomerRow[] = listUsers().map((user) => {
    const own = orders.filter((order) => order.customerId === user.id);
    const paid = own.filter((order) => order.status !== "cancelled");

    return {
      ...user,
      orderCount: own.length,
      totalSpent: paid.reduce((sum, order) => sum + order.total, 0),
      lastOrder: own[0]?.placedAt,
    };
  });

  return { customers };
}

export function filterCustomers(
  customers: CustomerRow[],
  query: string,
): CustomerRow[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return customers;

  return customers.filter(
    (customer) =>
      customer.name.toLowerCase().includes(needle) ||
      customer.email.toLowerCase().includes(needle) ||
      customer.role.toLowerCase().includes(needle),
  );
}
