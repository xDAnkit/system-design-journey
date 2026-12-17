/**
 * Layer: pages > customer/Dashboard
 * Purpose: customer home with stats, quick actions and recent orders
 * Used by: App
 */

import { useState } from "react";
import { Button, Heading, Text } from "@/components/atoms";
import { Footer, Header } from "@/components/organisms";
import { LazyVisible, MainLayout } from "@/components/templates";
import { useAuth, useCart, useToast } from "@/context";
import { createLazyComponent } from "@/services/lazy";
import { accountLabel, roleHomePath } from "@/utils";
import type { KpiSectionProps } from "./Parts/KpiSection";
import type { RecentOrdersSectionProps } from "./Parts/RecentOrdersSection";
import type { DashboardProps } from "./Dashboard.Types";
import { loadCustomerDashboard } from "./Dashboard.Services";
import styles from "./Dashboard.Styles.module.css";

const kpiSection = createLazyComponent<KpiSectionProps>(
  "customer.dashboard.kpi",
  () =>
    import("./Parts/KpiSection").then((module) => ({
      default: module.KpiSection,
    })),
);

const recentOrdersSection = createLazyComponent<RecentOrdersSectionProps>(
  "customer.dashboard.recentOrders",
  () =>
    import("./Parts/RecentOrdersSection").then((module) => ({
      default: module.RecentOrdersSection,
    })),
);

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

        <LazyVisible
          cached={kpiSection.cached}
          load={kpiSection.load}
          componentProps={{ items: stats }}
          loadingLabel="Loading account numbers"
          variant="kpi"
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

        <LazyVisible
          cached={recentOrdersSection.cached}
          load={recentOrdersSection.load}
          componentProps={{ recentOrders, totalOrders, onNavigate }}
          loadingLabel="Loading recent orders"
        />
      </div>
    </MainLayout>
  );
}
