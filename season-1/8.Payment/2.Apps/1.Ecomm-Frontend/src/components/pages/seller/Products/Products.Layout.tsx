/**
 * Layer: pages > seller/Products
 * Purpose: seller catalog and stock list with filters
 * Used by: App
 */

import { useMemo, useState } from "react";
import { Badge, Button, Text } from "@/components/atoms";
import { FormField, Input, Select } from "@/components/molecules";
import { DataTable, Sidebar } from "@/components/organisms";
import { AdminLayout } from "@/components/templates";
import { useAuth, useToast } from "@/context";
import { formatCurrency } from "@/utils";
import type { ProductsProps } from "./Products.Types";
import {
  CATEGORY_LABEL,
  filterSellerProducts,
  loadSellerProducts,
  STOCK_OPTIONS,
  TAG_LABEL,
  type StockFilter,
} from "./Products.Services";
import styles from "./Products.Styles.module.css";

const PAGE_SIZE = 5;

const NAV_LINKS = [
  { label: "Overview", href: "/seller" },
  { label: "Products", href: "/seller/products", active: true },
];

const COLUMNS = [
  { key: "product", label: "Product" },
  { key: "category", label: "Category" },
  { key: "price", label: "Price", align: "right" as const },
  { key: "stock", label: "Stock" },
  { key: "tag", label: "Label" },
];

export function Products({ onNavigate }: ProductsProps) {
  const { user, signOut } = useAuth();
  const { show } = useToast();
  const [query, setQuery] = useState("");
  const [stock, setStock] = useState<StockFilter>("all");
  const [page, setPage] = useState(1);

  const sellerName = user?.name ?? "";
  const products = useMemo(
    () => loadSellerProducts(sellerName).products,
    [sellerName],
  );

  const filtered = useMemo(
    () => filterSellerProducts(products, query, stock),
    [products, query, stock],
  );

  if (!user) return null;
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
      tag: product.tag ? (
        <Badge tone="neutral">{TAG_LABEL[product.tag]}</Badge>
      ) : (
        <Text size="sm" tone="muted">
          None
        </Text>
      ),
    },
  }));

  function handleSearch(value: string) {
    setQuery(value);
    setPage(1);
  }

  function handleStock(value: string) {
    setStock(value as StockFilter);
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
      subtitle={`${products.length} products listed under ${sellerName}`}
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
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onNavigate("/seller")}
        >
          Back to overview
        </Button>
      }
    >
      <div className={styles.root}>
        <div className={styles.filters}>
          <FormField id="seller-product-search" label="Search products">
            <Input
              id="seller-product-search"
              type="search"
              value={query}
              placeholder="Name, id or category"
              ariaLabel="Search seller products"
              onChange={handleSearch}
            />
          </FormField>

          <FormField id="seller-product-stock" label="Stock">
            <Select
              id="seller-product-stock"
              label="Filter by stock"
              value={stock}
              options={STOCK_OPTIONS}
              onChange={handleStock}
            />
          </FormField>
        </div>

        <Text size="sm" tone="muted">
          Showing {visible.length} of {filtered.length} matching products. The
          catalog is read only in this demo store.
        </Text>

        <DataTable
          label="Seller catalog"
          columns={COLUMNS}
          rows={rows}
          emptyLabel="No products match this filter."
          page={safePage}
          totalPages={totalPages}
          paginationLabel="Seller product pages"
          previousLabel="Previous page"
          nextLabel="Next page"
          onPageChange={setPage}
        />
      </div>
    </AdminLayout>
  );
}
