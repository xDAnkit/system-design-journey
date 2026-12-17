/**
 * Layer: pages > seller/Dashboard
 * Purpose: seller home with live numbers, recent orders and listed products
 * Used by: App
 */

import { Button } from "@/components/atoms";
import { Sidebar } from "@/components/organisms";
import { AdminLayout, LazyVisible } from "@/components/templates";
import { useAuth, useToast } from "@/context";
import { createLazyComponent } from "@/services/lazy";
import type { KpiSectionProps } from "./Parts/KpiSection";
import type { SellerOrdersSectionProps } from "./Parts/SellerOrdersSection";
import type { SellerProductsSectionProps } from "./Parts/SellerProductsSection";
import type { DashboardProps } from "./Dashboard.Types";
import { loadSellerDashboard } from "./Dashboard.Services";
import styles from "./Dashboard.Styles.module.css";

const NAV_LINKS = [
  { label: "Overview", href: "/seller", active: true },
  { label: "Products", href: "/seller/products" },
];

const kpiSection = createLazyComponent<KpiSectionProps>(
  "seller.dashboard.kpi",
  () =>
    import("./Parts/KpiSection").then((module) => ({
      default: module.KpiSection,
    })),
);

const sellerOrdersSection = createLazyComponent<SellerOrdersSectionProps>(
  "seller.dashboard.orders",
  () =>
    import("./Parts/SellerOrdersSection").then((module) => ({
      default: module.SellerOrdersSection,
    })),
);

const sellerProductsSection = createLazyComponent<SellerProductsSectionProps>(
  "seller.dashboard.products",
  () =>
    import("./Parts/SellerProductsSection").then((module) => ({
      default: module.SellerProductsSection,
    })),
);

export function Dashboard({ onNavigate }: DashboardProps) {
  const { user, signOut } = useAuth();
  const { show } = useToast();

  if (!user) return null;

  const sellerName = user.name;
  const { stats, products, orders } = loadSellerDashboard(sellerName);

  function handleSignOut() {
    signOut();
    show("Signed out.", "info");
    onNavigate("/");
  }

  return (
    <AdminLayout
      title="Seller dashboard"
      subtitle={`${sellerName} performance on Jaldi-The Late`}
      sidebar={
        <Sidebar
          label="Seller sections"
          title={sellerName}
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
        <LazyVisible
          cached={kpiSection.cached}
          load={kpiSection.load}
          componentProps={{ items: stats }}
          loadingLabel="Loading seller numbers"
          variant="kpi"
        />

        <LazyVisible
          cached={sellerOrdersSection.cached}
          load={sellerOrdersSection.load}
          componentProps={{ sellerName, orders }}
          loadingLabel="Loading seller orders"
        />

        <LazyVisible
          cached={sellerProductsSection.cached}
          load={sellerProductsSection.load}
          componentProps={{ products, onNavigate }}
          loadingLabel="Loading listed products"
        />
      </div>
    </AdminLayout>
  );
}
