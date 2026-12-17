/**
 * Layer: pages > admin/Dashboard
 * Purpose: store health, live numbers and the newest orders
 * Used by: App
 */

import { useState } from "react";
import { Badge, Button, Heading, Text } from "@/components/atoms";
import { DataTable, KpiRow, Sidebar } from "@/components/organisms";
import { AdminLayout } from "@/components/templates";
import { useAuth, useToast } from "@/context";
import { formatCurrency, formatDay } from "@/utils";
import type { OrderStatus } from "@/types";
import type { DashboardProps } from "./Dashboard.Types";
import { loadDashboard } from "./Dashboard.Services";
import styles from "./Dashboard.Styles.module.css";

const NAV_LINKS = [
  { label: "Dashboard", href: "/admin", active: true },
  { label: "Products", href: "/admin/products" },
  { label: "Orders", href: "/admin/orders" },
  { label: "Customers", href: "/admin/customers" },
];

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

export function Dashboard({ onNavigate }: DashboardProps) {
  const { signOut } = useAuth();
  const { show } = useToast();
  const [page, setPage] = useState(1);
  const { stats, orders } = loadDashboard();

  function handleSignOut() {
    signOut();
    show("Signed out.", "info");
    onNavigate("/");
  }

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
    <AdminLayout
      title="Dashboard"
      subtitle="Today across the storefront"
      sidebar={
        <Sidebar
          label="Admin sections"
          title="Store admin"
          links={NAV_LINKS}
          onNavigate={onNavigate}
          footer={
            <Button variant="ghost" size="sm" fullWidth onClick={handleSignOut}>
              Sign out
            </Button>
          }
        />
      }
      actions={
        <div className={styles.actions}>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onNavigate("/admin/orders")}
          >
            Manage orders
          </Button>
          <Button variant="secondary" size="sm" onClick={() => onNavigate("/")}>
            View store
          </Button>
        </div>
      }
    >
      <div className={styles.root}>
        <KpiRow
          label="Today at a glance"
          items={stats}
          upLabel="Up"
          downLabel="Down"
          flatLabel="No change"
        />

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
      </div>
    </AdminLayout>
  );
}
