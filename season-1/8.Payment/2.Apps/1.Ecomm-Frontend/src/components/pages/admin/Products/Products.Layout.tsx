/**
 * Layer: pages > admin/Products
 * Purpose: catalog list with search, category filter and stock status
 * Used by: App
 */

import { useMemo, useState } from "react";
import { Badge, Button, Text } from "@/components/atoms";
import { FormField, Input, Select } from "@/components/molecules";
import { DataTable, Sidebar } from "@/components/organisms";
import { AdminLayout } from "@/components/templates";
import { useAuth, useToast } from "@/context";
import { formatCurrency } from "@/utils";
import type { ProductCategory } from "@/types";
import type { ProductsProps } from "./Products.Types";
import {
  CATEGORY_LABEL,
  CATEGORY_OPTIONS,
  filterProducts,
  loadAdminProducts,
} from "./Products.Services";
import styles from "./Products.Styles.module.css";

const PAGE_SIZE = 5;

const NAV_LINKS = [
  { label: "Dashboard", href: "/admin" },
  { label: "Products", href: "/admin/products", active: true },
  { label: "Orders", href: "/admin/orders" },
  { label: "Customers", href: "/admin/customers" },
];

const COLUMNS = [
  { key: "product", label: "Product" },
  { key: "brand", label: "Brand" },
  { key: "category", label: "Category" },
  { key: "price", label: "Price", align: "right" as const },
  { key: "stock", label: "Stock" },
];

export function Products({ onNavigate }: ProductsProps) {
  const { signOut } = useAuth();
  const { show } = useToast();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ProductCategory | "all">("all");
  const [page, setPage] = useState(1);
  const { items, totalCount } = loadAdminProducts();

  const filtered = useMemo(
    () => filterProducts(items, query, category),
    [items, query, category],
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const rows = visible.map((product) => ({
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
      brand: <Text size="sm">{product.brand}</Text>,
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

  function handleSearch(value: string) {
    setQuery(value);
    setPage(1);
  }

  function handleCategory(value: string) {
    setCategory(value as ProductCategory | "all");
    setPage(1);
  }

  function handleSignOut() {
    signOut();
    show("Signed out.", "info");
    onNavigate("/");
  }

  return (
    <AdminLayout
      title="Products"
      subtitle={`${totalCount} products in the storefront catalog`}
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
          <FormField id="admin-product-search" label="Search catalog">
            <Input
              id="admin-product-search"
              type="search"
              value={query}
              placeholder="Name, brand or product id"
              ariaLabel="Search products"
              onChange={handleSearch}
            />
          </FormField>

          <FormField id="admin-product-category" label="Category">
            <Select
              id="admin-product-category"
              label="Filter by category"
              value={category}
              options={CATEGORY_OPTIONS}
              onChange={handleCategory}
            />
          </FormField>
        </div>

        <Text size="sm" tone="muted">
          Showing {visible.length} of {filtered.length} matching products.
        </Text>

        <DataTable
          label="Catalog products"
          columns={COLUMNS}
          rows={rows}
          emptyLabel="No products match this filter."
          page={safePage}
          totalPages={totalPages}
          paginationLabel="Product pages"
          previousLabel="Previous page"
          nextLabel="Next page"
          onPageChange={setPage}
        />
      </div>
    </AdminLayout>
  );
}
