/**
 * Layer: pages > seller/Dashboard
 * Purpose: seller sales, products and order rows for the signed in brand
 * Used by: Dashboard.Layout
 */

import { listOrders } from "@/services/order";
import { listProducts } from "@/services/product";
import { formatCurrency } from "@/utils";
import type { SellerDashboardData, SellerOrderRow } from "./Dashboard.Types";

export function loadSellerDashboard(sellerName: string): SellerDashboardData {
  const products = listProducts().items.filter(
    (product) => product.brand === sellerName,
  );
  const productIds = new Set(products.map((product) => product.id));

  const orders: SellerOrderRow[] = listOrders()
    .map((order) => {
      const ownLines = order.lines.filter((line) =>
        productIds.has(line.productId),
      );
      return {
        order,
        ownUnits: ownLines.reduce((sum, line) => sum + line.quantity, 0),
        ownTotal: ownLines.reduce(
          (sum, line) => sum + line.price * line.quantity,
          0,
        ),
      };
    })
    .filter((row) => row.ownUnits > 0);

  const activeOrders = orders.filter((row) => row.order.status !== "cancelled");
  const sales = activeOrders.reduce((sum, row) => sum + row.ownTotal, 0);
  const units = activeOrders.reduce((sum, row) => sum + row.ownUnits, 0);
  const toPack = orders.filter(
    (row) => row.order.status === "placed" || row.order.status === "packed",
  ).length;

  return {
    stats: [
      {
        id: "sales",
        label: "Sales",
        value: formatCurrency(sales),
        delta: 0,
        hint: "Across all seller orders",
      },
      {
        id: "units",
        label: "Units sold",
        value: String(units),
        delta: 0,
        hint: "Active orders only",
      },
      {
        id: "pack",
        label: "Orders to pack",
        value: String(toPack),
        delta: 0,
        hint: "Placed or packed",
      },
      {
        id: "products",
        label: "Live products",
        value: String(products.length),
        delta: 0,
        hint: `Listed under ${sellerName}`,
      },
    ],
    products,
    orders,
  };
}
