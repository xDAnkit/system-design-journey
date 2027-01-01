/**
 * Layer: pages > seller/Dashboard > Parts
 * Purpose: listed products table, loaded on demand
 * Used by: seller Dashboard.Layout
 */

import { Badge, Button, Heading, Text } from "@/components/atoms";
import { DataTable } from "@/components/organisms";
import { formatCurrency } from "@/utils";
import type { ProductCategory } from "@/types";
import type { SellerProductsSectionProps } from "./SellerProductsSection.Types";
import styles from "./SellerProductsSection.Styles.module.css";

const CATEGORY_LABEL: Record<ProductCategory, string> = {
  electronics: "Electronics",
  fashion: "Fashion",
  home: "Home",
  beauty: "Beauty",
  grocery: "Grocery",
};

const PRODUCT_COLUMNS = [
  { key: "product", label: "Product" },
  { key: "category", label: "Category" },
  { key: "price", label: "Price", align: "right" as const },
  { key: "stock", label: "Stock" },
];

export function SellerProductsSection({
  products,
  onNavigate,
}: SellerProductsSectionProps) {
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

  return (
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
  );
}
