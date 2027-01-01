/**
 * Layer: pages > seller/Dashboard > Parts
 * Purpose: orders that include seller products, loaded on demand
 * Used by: seller Dashboard.Layout
 */

import { Badge, Heading, Text } from "@/components/atoms";
import { DataTable } from "@/components/organisms";
import { formatCurrency, formatDay } from "@/utils";
import type { OrderStatus } from "@/types";
import type { SellerOrdersSectionProps } from "./SellerOrdersSection.Types";
import styles from "./SellerOrdersSection.Styles.module.css";

const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: "Placed",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const STATUS_TONE: Record<
  OrderStatus,
  "neutral" | "brand" | "success" | "warning" | "danger"
> = {
  placed: "warning",
  packed: "warning",
  shipped: "brand",
  delivered: "success",
  cancelled: "danger",
};

const ORDER_COLUMNS = [
  { key: "order", label: "Order" },
  { key: "customer", label: "Customer" },
  { key: "items", label: "Your items", align: "right" as const },
  { key: "share", label: "Your share", align: "right" as const },
  { key: "status", label: "Status" },
  { key: "placed", label: "Placed", align: "right" as const },
];

export function SellerOrdersSection({
  sellerName,
  orders,
}: SellerOrdersSectionProps) {
  const recentOrders = orders.slice(0, 5);

  const orderRows = recentOrders.map((row) => ({
    id: row.order.id,
    cells: {
      order: (
        <Text size="sm" weight="medium">
          {row.order.id}
        </Text>
      ),
      customer: <Text size="sm">{row.order.customer}</Text>,
      items: <Text size="sm">{row.ownUnits}</Text>,
      share: (
        <Text size="sm" weight="medium">
          {formatCurrency(row.ownTotal)}
        </Text>
      ),
      status: (
        <Badge tone={STATUS_TONE[row.order.status]}>
          {STATUS_LABEL[row.order.status]}
        </Badge>
      ),
      placed: (
        <Text size="sm" tone="muted">
          {formatDay(row.order.placedAt)}
        </Text>
      ),
    },
  }));

  return (
    <section className={styles.section} aria-label="Recent orders">
      <div className={styles.sectionHead}>
        <Heading level={2} size="md">
          Orders with your products
        </Heading>
        <Text size="sm" tone="muted">
          Customer orders that include at least one item from {sellerName}.
        </Text>
      </div>

      <DataTable
        label="Seller orders"
        columns={ORDER_COLUMNS}
        rows={orderRows}
        emptyLabel="No orders include your products yet."
        page={1}
        totalPages={1}
        paginationLabel="Seller order pages"
        previousLabel="Previous page"
        nextLabel="Next page"
        onPageChange={() => undefined}
      />
    </section>
  );
}
