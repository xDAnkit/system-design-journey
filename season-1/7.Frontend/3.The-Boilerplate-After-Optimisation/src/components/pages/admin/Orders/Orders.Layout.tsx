/**
 * Layer: pages > admin/Orders
 * Purpose: all orders with search, status filter and live status updates
 * Used by: App
 */

import { useMemo, useState } from "react";
import { Button, Text } from "@/components/atoms";
import { Alert, FormField, Input, Select } from "@/components/molecules";
import { DataTable, Sidebar } from "@/components/organisms";
import { AdminLayout } from "@/components/templates";
import { useAuth, useToast } from "@/context";
import { formatCurrency, formatDay } from "@/utils";
import type { OrderStatus } from "@/types";
import type { OrdersProps } from "./Orders.Types";
import {
  filterOrders,
  loadAdminOrders,
  setOrderStatus,
  STATUS_FILTER_OPTIONS,
  STATUS_LABEL,
  STATUS_OPTIONS,
} from "./Orders.Services";
import styles from "./Orders.Styles.module.css";

const PAGE_SIZE = 5;

const NAV_LINKS = [
  { label: "Dashboard", href: "/admin" },
  { label: "Products", href: "/admin/products" },
  { label: "Orders", href: "/admin/orders", active: true },
  { label: "Customers", href: "/admin/customers" },
];

const COLUMNS = [
  { key: "order", label: "Order" },
  { key: "customer", label: "Customer" },
  { key: "items", label: "Items" },
  { key: "status", label: "Status" },
  { key: "total", label: "Total", align: "right" as const },
  { key: "placed", label: "Placed", align: "right" as const },
];

export function Orders({ onNavigate }: OrdersProps) {
  const { signOut } = useAuth();
  const { show } = useToast();
  const [orders, setOrders] = useState(() => loadAdminOrders().orders);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<OrderStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | undefined>(undefined);

  const filtered = useMemo(
    () => filterOrders(orders, query, status),
    [orders, query, status],
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  function handleSearch(value: string) {
    setQuery(value);
    setPage(1);
  }

  function handleStatusFilter(value: string) {
    setStatus(value as OrderStatus | "all");
    setPage(1);
  }

  function handleStatusChange(orderId: string, next: string) {
    const nextStatus = next as OrderStatus;
    try {
      setOrders(setOrderStatus(orderId, nextStatus));
      setError(undefined);
      show(
        `${orderId} marked as ${STATUS_LABEL[nextStatus].toLowerCase()}.`,
        "success",
      );
    } catch (caught) {
      const message =
        caught instanceof Error
          ? caught.message
          : "Unable to update this order.";
      setError(message);
      show(message, "danger");
    }
  }

  function handleSignOut() {
    signOut();
    show("Signed out.", "info");
    onNavigate("/");
  }

  const rows = visible.map((order) => ({
    id: order.id,
    cells: {
      order: (
        <Text size="sm" weight="medium">
          {order.id}
        </Text>
      ),
      customer: <Text size="sm">{order.customer}</Text>,
      items: (
        <Text size="sm" tone="muted">
          {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
        </Text>
      ),
      status: (
        <Select
          label={`Status for ${order.id}`}
          value={order.status}
          options={STATUS_OPTIONS}
          onChange={(value) => handleStatusChange(order.id, value)}
          className={styles.statusSelect}
        />
      ),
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
      title="Orders"
      subtitle={`${orders.length} orders in the store`}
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
        <Button variant="secondary" size="sm" onClick={() => onNavigate("/")}>
          View store
        </Button>
      }
    >
      <div className={styles.root}>
        <div className={styles.filters}>
          <FormField id="admin-order-search" label="Search orders">
            <Input
              id="admin-order-search"
              type="search"
              value={query}
              placeholder="Order id or customer name"
              ariaLabel="Search orders"
              onChange={handleSearch}
            />
          </FormField>

          <FormField id="admin-order-status" label="Status">
            <Select
              id="admin-order-status"
              label="Filter by status"
              value={status}
              options={STATUS_FILTER_OPTIONS}
              onChange={handleStatusFilter}
            />
          </FormField>
        </div>

        {error ? (
          <Alert title="Order update failed" tone="danger">
            {error}
          </Alert>
        ) : null}

        <Text size="sm" tone="muted">
          Showing {visible.length} of {filtered.length} matching orders.
          Changing status updates the order for the customer too.
        </Text>

        <DataTable
          label="Store orders"
          columns={COLUMNS}
          rows={rows}
          emptyLabel="No orders match this filter."
          page={safePage}
          totalPages={totalPages}
          paginationLabel="Order pages"
          previousLabel="Previous page"
          nextLabel="Next page"
          onPageChange={setPage}
        />
      </div>
    </AdminLayout>
  );
}
