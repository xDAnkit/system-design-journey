/**
 * Layer: pages > customer/Orders/OrderList
 * Purpose: all orders of the customer with status filters
 * Used by: App
 */

import { useState } from "react";
import { Heading, Text } from "@/components/atoms";
import { TabBar } from "@/components/molecules";
import {
  EmptyStateBlock,
  Footer,
  Header,
  OrderCard,
} from "@/components/organisms";
import { MainLayout } from "@/components/templates";
import { useAuth, useCart, useToast } from "@/context";
import { accountLabel, roleHomePath } from "@/utils";
import type { OrderStatus } from "@/types";
import type { OrderListProps } from "./OrderList.Types";
import { ORDER_TABS, filterOrders, loadOrderList } from "./OrderList.Services";
import styles from "./OrderList.Styles.module.css";

const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: "Placed",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function OrderList({ onNavigate }: OrderListProps) {
  const { user, signOut } = useAuth();
  const { itemCount } = useCart();
  const { show } = useToast();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("all");

  if (!user) return null;

  const { brand, tagline, legal, columns, orders } = loadOrderList(user.id);
  const visible = filterOrders(orders, tab);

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
            Your orders
          </Heading>
          <Text size="sm" tone="muted">
            {orders.length} order{orders.length === 1 ? "" : "s"} placed with
            this account.
          </Text>
        </div>

        <TabBar
          items={ORDER_TABS}
          value={tab}
          label="Order filters"
          onChange={setTab}
        />

        {visible.length === 0 ? (
          <EmptyStateBlock
            title={tab === "all" ? "No orders yet" : "No orders in this view"}
            body={
              tab === "all"
                ? "When you place an order it will appear here with delivery status."
                : "Try another tab or place a new order from the catalog."
            }
            actionLabel="Browse the catalog"
            onAction={() => onNavigate("/catalog")}
          />
        ) : (
          <div className={styles.grid}>
            {visible.map((order) => (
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
      </div>
    </MainLayout>
  );
}
