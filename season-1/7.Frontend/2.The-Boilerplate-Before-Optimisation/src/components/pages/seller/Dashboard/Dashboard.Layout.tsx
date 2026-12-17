/**
 * Layer: pages > seller/Dashboard
 * Purpose: seller home with live numbers, recent orders and listed products
 * Used by: App
 */

import { Badge, Button, Heading, Text } from "@/components/atoms";
import { DataTable, KpiRow, Sidebar } from "@/components/organisms";
import { AdminLayout } from "@/components/templates";
import { useAuth, useToast } from "@/context";
import { formatCurrency, formatDay } from "@/utils";
import type { OrderStatus, ProductCategory } from "@/types";
import type { DashboardProps } from "./Dashboard.Types";
import { loadSellerDashboard } from "./Dashboard.Services";
import styles from "./Dashboard.Styles.module.css";

const NAV_LINKS = [
  { label: "Overview", href: "/seller", active: true },
  { label: "Products", href: "/seller/products" },
];

const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: "Placed",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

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

const CATEGORY_LABEL: Record<ProductCategory, string> = {
  electronics: "Electronics",
  fashion: "Fashion",
  home: "Home",
  beauty: "Beauty",
  grocery: "Grocery",
};

const ORDER_COLUMNS = [
  { key: "order", label: "Order" },
  { key: "customer", label: "Customer" },
  { key: "items", label: "Your items", align: "right" as const },
  { key: "share", label: "Your share", align: "right" as const },
  { key: "status", label: "Status" },
  { key: "placed", label: "Placed", align: "right" as const },
];

const PRODUCT_COLUMNS = [
  { key: "product", label: "Product" },
  { key: "category", label: "Category" },
  { key: "price", label: "Price", align: "right" as const },
  { key: "stock", label: "Stock" },
];

export function Dashboard({ onNavigate }: DashboardProps) {
  const { user, signOut } = useAuth();
  const { show } = useToast();

  if (!user) return null;

  const sellerName = user.name;
  const { stats, products, orders } = loadSellerDashboard(sellerName);
  const recentOrders = orders.slice(0, 5);

  const orderRows = recentOrders.map((row) => ({
    id: row.order.id,
    cells: {
      order: (
        <Text size="sm" weight="medium">
          {row.order.id}
        </Text>
      ),
      customer: <Text size="sm">{row.order.customer}</Text>,
      items: <Text size="sm">{row.ownUnits}</Text>,
      share: (
        <Text size="sm" weight="medium">
          {formatCurrency(row.ownTotal)}
        </Text>
      ),
      status: (
        <Badge tone={STATUS_TONE[row.order.status]}>
          {STATUS_LABEL[row.order.status]}
        </Badge>
      ),
      placed: (
        <Text size="sm" tone="muted">
          {formatDay(row.order.placedAt)}
        </Text>
      ),
    },
  }));

  const productRows = products.map((product) => ({
    id: product.id,
    cells: {
      product: (
        <div className={styles.productCell}>
          <Text size="sm" weight="medium">
            {product.name}
          </Text>
          <Text size="xs" tone="muted">
            {product.id}
          </Text>
        </div>
      ),
      category: <Text size="sm">{CATEGORY_LABEL[product.category]}</Text>,
      price: (
        <Text size="sm" weight="medium">
          {formatCurrency(product.price)}
        </Text>
      ),
      stock: (
        <Badge tone={product.inStock ? "success" : "danger"}>
          {product.inStock ? "In stock" : "Sold out"}
        </Badge>
      ),
    },
  }));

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
        <KpiRow
          label="Seller numbers at a glance"
          items={stats}
          upLabel="Up"
          downLabel="Down"
          flatLabel="No change"
        />

        <section className={styles.section} aria-label="Recent orders">
          <div className={styles.sectionHead}>
            <Heading level={2} size="md">
              Orders with your products
            </Heading>
            <Text size="sm" tone="muted">
              Customer orders that include at least one item from {sellerName}.
            </Text>
          </div>

          <DataTable
            label="Seller orders"
            columns={ORDER_COLUMNS}
            rows={orderRows}
            emptyLabel="No orders include your products yet."
            page={1}
            totalPages={1}
            paginationLabel="Seller order pages"
            previousLabel="Previous page"
            nextLabel="Next page"
            onPageChange={() => undefined}
          />
        </section>

        <section className={styles.section} aria-label="Listed products">
          <div className={styles.sectionHead}>
            <div className={styles.sectionTitle}>
              <Heading level={2} size="md">
                Your products
              </Heading>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onNavigate("/seller/products")}
              >
                Manage products
              </Button>
            </div>
            <Text size="sm" tone="muted">
              Products currently listed under your brand.
            </Text>
          </div>

          <DataTable
            label="Seller products"
            columns={PRODUCT_COLUMNS}
            rows={productRows}
            emptyLabel="No products are listed under your brand yet."
            page={1}
            totalPages={1}
            paginationLabel="Seller product pages"
            previousLabel="Previous page"
            nextLabel="Next page"
            onPageChange={() => undefined}
          />
        </section>
      </div>
    </AdminLayout>
  );
}
