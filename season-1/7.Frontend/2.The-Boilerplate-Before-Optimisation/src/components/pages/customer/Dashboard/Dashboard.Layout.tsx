/**
 * Layer: pages > customer/Dashboard
 * Purpose: customer home with stats, quick actions and recent orders
 * Used by: App
 */

import { useState } from "react";
import { Button, Heading, Text } from "@/components/atoms";
import {
  EmptyStateBlock,
  Footer,
  Header,
  KpiRow,
  OrderCard,
} from "@/components/organisms";
import { MainLayout } from "@/components/templates";
import { useAuth, useCart, useToast } from "@/context";
import { accountLabel, roleHomePath } from "@/utils";
import type { OrderStatus } from "@/types";
import type { DashboardProps } from "./Dashboard.Types";
import { loadCustomerDashboard } from "./Dashboard.Services";
import styles from "./Dashboard.Styles.module.css";

const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: "Placed",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function Dashboard({ onNavigate }: DashboardProps) {
  const { user, signOut } = useAuth();
  const { itemCount } = useCart();
  const { show } = useToast();
  const [query, setQuery] = useState("");

  if (!user) return null;

  const { brand, tagline, legal, columns, stats, recentOrders, totalOrders } =
    loadCustomerDashboard(user.id);
  const firstName = user.name.trim().split(/\s+/)[0] || user.name;

  function handleSearchSubmit(value: string) {
    const needle = value.trim();
    onNavigate(
      needle ? `/catalog?q=${encodeURIComponent(needle)}` : "/catalog",
    );
  }

  function handleSignOut() {
    signOut();
    show("Signed out.", "info");
    onNavigate("/");
  }

  return (
    <MainLayout
      header={
        <Header
          brand={brand}
          cartCount={itemCount}
          cartLabel="Cart"
          accountLabel={accountLabel(user.name)}
          accountUser={user}
          signOutLabel="Sign out"
          searchValue={query}
          searchLabel="Search products"
          searchPlaceholder="Search for anything you need"
          searchSubmitLabel="Search"
          onSearch={setQuery}
          onSearchSubmit={handleSearchSubmit}
          onOpenCart={() => onNavigate("/cart")}
          onOpenAccount={() => onNavigate(roleHomePath(user.role))}
          onSignOut={handleSignOut}
        />
      }
      footer={
        <Footer
          brand={brand}
          tagline={tagline}
          columns={columns}
          legal={legal}
        />
      }
    >
      <div className={styles.root}>
        <div className={styles.intro}>
          <Heading level={1} size="lg">
            Hello, {firstName}
          </Heading>
          <Text size="sm" tone="muted">
            Track your orders, manage addresses and pick up where you left off.
          </Text>
        </div>

        <KpiRow
          label="Your account at a glance"
          items={stats}
          upLabel="Up"
          downLabel="Down"
          flatLabel="No change"
        />

        <div className={styles.quick}>
          <Button onClick={() => onNavigate("/catalog")}>
            Continue shopping
          </Button>
          <Button variant="secondary" onClick={() => onNavigate("/orders")}>
            All orders
          </Button>
          <Button
            variant="secondary"
            onClick={() => onNavigate("/account/profile")}
          >
            Profile and addresses
          </Button>
          <Button variant="ghost" onClick={handleSignOut}>
            Sign out
          </Button>
        </div>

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
      </div>
    </MainLayout>
  );
}
