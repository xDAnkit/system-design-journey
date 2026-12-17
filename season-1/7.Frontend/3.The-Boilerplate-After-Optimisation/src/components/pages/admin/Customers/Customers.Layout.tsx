/**
 * Layer: pages > admin/Customers
 * Purpose: people with accounts, their roles, orders and spend
 * Used by: App
 */

import { useMemo, useState } from "react";
import { Badge, Button, Text } from "@/components/atoms";
import { FormField, Input } from "@/components/molecules";
import { DataTable, Sidebar } from "@/components/organisms";
import { AdminLayout } from "@/components/templates";
import { useAuth, useToast } from "@/context";
import { formatCurrency, formatDay } from "@/utils";
import type { UserRole } from "@/types";
import type { CustomersProps } from "./Customers.Types";
import {
  filterCustomers,
  loadAdminCustomers,
  ROLE_LABEL,
} from "./Customers.Services";
import styles from "./Customers.Styles.module.css";

const PAGE_SIZE = 5;

const NAV_LINKS = [
  { label: "Dashboard", href: "/admin" },
  { label: "Products", href: "/admin/products" },
  { label: "Orders", href: "/admin/orders" },
  { label: "Customers", href: "/admin/customers", active: true },
];

const ROLE_TONE: Record<UserRole, "neutral" | "brand" | "warning"> = {
  customer: "neutral",
  admin: "brand",
  seller: "warning",
};

const COLUMNS = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "role", label: "Role" },
  { key: "orders", label: "Orders", align: "right" as const },
  { key: "spent", label: "Spent", align: "right" as const },
  { key: "last", label: "Last order", align: "right" as const },
];

export function Customers({ onNavigate }: CustomersProps) {
  const { signOut } = useAuth();
  const { show } = useToast();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const { customers } = loadAdminCustomers();

  const filtered = useMemo(
    () => filterCustomers(customers, query),
    [customers, query],
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const rows = visible.map((customer) => ({
    id: customer.id,
    cells: {
      name: (
        <div className={styles.nameCell}>
          <Text size="sm" weight="medium">
            {customer.name}
          </Text>
          {customer.phone ? (
            <Text size="xs" tone="muted">
              {customer.phone}
            </Text>
          ) : null}
        </div>
      ),
      email: <Text size="sm">{customer.email}</Text>,
      role: (
        <Badge tone={ROLE_TONE[customer.role]}>
          {ROLE_LABEL[customer.role]}
        </Badge>
      ),
      orders: <Text size="sm">{customer.orderCount}</Text>,
      spent: (
        <Text size="sm" weight="medium">
          {formatCurrency(customer.totalSpent)}
        </Text>
      ),
      last: (
        <Text size="sm" tone="muted">
          {customer.lastOrder ? formatDay(customer.lastOrder) : "No orders yet"}
        </Text>
      ),
    },
  }));

  function handleSearch(value: string) {
    setQuery(value);
    setPage(1);
  }

  function handleSignOut() {
    signOut();
    show("Signed out.", "info");
    onNavigate("/");
  }

  return (
    <AdminLayout
      title="Customers"
      subtitle={`${customers.length} people with a store account`}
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
          <FormField id="admin-customer-search" label="Search accounts">
            <Input
              id="admin-customer-search"
              type="search"
              value={query}
              placeholder="Name, email or role"
              ariaLabel="Search customers"
              onChange={handleSearch}
            />
          </FormField>
        </div>

        <Text size="sm" tone="muted">
          Showing {visible.length} of {filtered.length} matching accounts.
        </Text>

        <DataTable
          label="Store accounts"
          columns={COLUMNS}
          rows={rows}
          emptyLabel="No accounts match this search."
          page={safePage}
          totalPages={totalPages}
          paginationLabel="Customer pages"
          previousLabel="Previous page"
          nextLabel="Next page"
          onPageChange={setPage}
        />
      </div>
    </AdminLayout>
  );
}
