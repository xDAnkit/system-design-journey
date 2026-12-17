/**
 * Layer: pages > customer/Dashboard > Parts
 * Purpose: recent orders cards or empty state, loaded on demand
 * Used by: customer Dashboard.Layout
 */

import { Heading, Text } from "@/components/atoms";
import { EmptyStateBlock, OrderCard } from "@/components/organisms";
import type { OrderStatus } from "@/types";
import type { RecentOrdersSectionProps } from "./RecentOrdersSection.Types";
import styles from "./RecentOrdersSection.Styles.module.css";

const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: "Placed",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function RecentOrdersSection({
  recentOrders,
  totalOrders,
  onNavigate,
}: RecentOrdersSectionProps) {
  return (
    <section className={styles.section} aria-label="Recent orders">
      <div className={styles.sectionHead}>
        <Heading level={2} size="md">
          Recent orders
        </Heading>
        <Text size="sm" tone="muted">
          {totalOrders > 0
            ? `Your latest ${recentOrders.length} of ${totalOrders} orders.`
            : "Orders you place will show up here."}
        </Text>
      </div>

      {recentOrders.length === 0 ? (
        <EmptyStateBlock
          title="No orders yet"
          body="Your first order will appear here with live delivery status."
          actionLabel="Browse the catalog"
          hint="Delivery in 10 minutes. Free delivery on orders over Rs 199"
          onAction={() => onNavigate("/catalog")}
        />
      ) : (
        <div className={styles.orders}>
          {recentOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              statusLabel={STATUS_LABEL[order.status]}
              itemsText="Items"
              placedLabel="Placed"
              openLabel="View order"
              onOpen={(id) => onNavigate(`/orders/${id}`)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
