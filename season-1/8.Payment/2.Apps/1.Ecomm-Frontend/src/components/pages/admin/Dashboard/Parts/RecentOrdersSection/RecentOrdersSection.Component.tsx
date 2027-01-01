/**
 * Layer: pages > admin/Dashboard > Parts
 * Purpose: recent orders table, loaded on demand
 * Used by: admin Dashboard.Layout
 */

import { useState } from "react";
import { Badge, Heading, Text } from "@/components/atoms";
import { DataTable } from "@/components/organisms";
import { formatCurrency, formatDay } from "@/utils";
import type { OrderStatus } from "@/types";
import type { RecentOrdersSectionProps } from "./RecentOrdersSection.Types";
import styles from "./RecentOrdersSection.Styles.module.css";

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

const COLUMNS = [
  { key: "order", label: "Order" },
  { key: "customer", label: "Customer" },
  { key: "status", label: "Status" },
  { key: "total", label: "Total", align: "right" as const },
  { key: "placed", label: "Placed", align: "right" as const },
];

export function RecentOrdersSection({ orders }: RecentOrdersSectionProps) {
  const [page, setPage] = useState(1);

  const rows = orders.map((order) => ({
    id: order.id,
    cells: {
      order: (
        <Text size="sm" weight="medium">
          {order.id}
        </Text>
      ),
      customer: <Text size="sm">{order.customer}</Text>,
      status: <Badge tone={STATUS_TONE[order.status]}>{order.status}</Badge>,
      total: (
        <Text size="sm" weight="medium">
          {formatCurrency(order.total)}
        </Text>
      ),
      placed: (
        <Text size="sm" tone="muted">
          {formatDay(order.placedAt)}
        </Text>
      ),
    },
  }));

  return (
    <section className={styles.section} aria-label="Recent orders">
      <div className={styles.sectionHead}>
        <Heading level={2} size="md">
          Recent orders
        </Heading>
        <Text size="sm" tone="muted">
          The latest {orders.length} orders across all customers.
        </Text>
      </div>

      <DataTable
        label="Recent orders"
        columns={COLUMNS}
        rows={rows}
        emptyLabel="No orders yet."
        page={page}
        totalPages={1}
        paginationLabel="Order pages"
        previousLabel="Previous page"
        nextLabel="Next page"
        onPageChange={setPage}
      />
    </section>
  );
}
