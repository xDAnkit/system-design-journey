/**
 * Layer: pages > admin/Dashboard
 * Purpose: store health, live numbers and the newest orders
 * Used by: App
 */

import { Button } from "@/components/atoms";
import { Sidebar } from "@/components/organisms";
import { AdminLayout, LazyVisible } from "@/components/templates";
import { useAuth, useToast } from "@/context";
import { createLazyComponent } from "@/services/lazy";
import type { KpiSectionProps } from "./Parts/KpiSection";
import type { RecentOrdersSectionProps } from "./Parts/RecentOrdersSection";
import type { DashboardProps } from "./Dashboard.Types";
import { loadDashboard } from "./Dashboard.Services";
import styles from "./Dashboard.Styles.module.css";

const NAV_LINKS = [
  { label: "Dashboard", href: "/admin", active: true },
  { label: "Products", href: "/admin/products" },
  { label: "Orders", href: "/admin/orders" },
  { label: "Customers", href: "/admin/customers" },
];

const kpiSection = createLazyComponent<KpiSectionProps>(
  "admin.dashboard.kpi",
  () =>
    import("./Parts/KpiSection").then((module) => ({
      default: module.KpiSection,
    })),
);

const recentOrdersSection = createLazyComponent<RecentOrdersSectionProps>(
  "admin.dashboard.recentOrders",
  () =>
    import("./Parts/RecentOrdersSection").then((module) => ({
      default: module.RecentOrdersSection,
    })),
);

export function Dashboard({ onNavigate }: DashboardProps) {
  const { signOut } = useAuth();
  const { show } = useToast();
  const { stats, orders } = loadDashboard();

  function handleSignOut() {
    signOut();
    show("Signed out.", "info");
    onNavigate("/");
  }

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
        <LazyVisible
          cached={kpiSection.cached}
          load={kpiSection.load}
          componentProps={{ items: stats }}
          loadingLabel="Loading today numbers"
          variant="kpi"
        />

        <LazyVisible
          cached={recentOrdersSection.cached}
          load={recentOrdersSection.load}
          componentProps={{ orders }}
          loadingLabel="Loading recent orders"
        />
      </div>
    </AdminLayout>
  );
}
