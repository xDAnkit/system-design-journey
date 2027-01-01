/**
 * Layer: organisms > ProductGrid
 * Purpose: responsive product grid with loading cards and an empty text
 * Used by: Home page, Catalog page, seller products
 * TODO: infinite scroll hook
 */

import { Skeleton, Text } from "@/components/atoms";
import { cx } from "@/utils/ClassNames";
import { ProductCard } from "../ProductCard/ProductCard.Component";
import type { ProductGridProps } from "./ProductGrid.Types";
import styles from "./ProductGrid.Styles.module.css";

const SKELETON_COUNT = 8;

export function ProductGrid({
  products,
  label,
  emptyLabel,
  ratingLabel,
  addLabel,
  soldOutLabel,
  quantities,
  decreaseLabel,
  increaseLabel,
  variant = "standard",
  showRank = false,
  viewLabel,
  loading = false,
  loadingLabel = "Loading products",
  onOpen,
  onAdd,
  onQuantityChange,
}: ProductGridProps) {
  const gridClass = cx(
    styles.root,
    variant === "horizontal" && styles.horizontal,
    variant === "compact" && styles.compact,
    variant === "overlay" && styles.overlay,
  );

  if (loading) {
    return (
      <ul className={gridClass} aria-label={loadingLabel} aria-busy="true">
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <li key={index} className={styles.item} aria-hidden="true">
            <div className={styles.skeleton}>
              <Skeleton height="auto" className={styles.skeletonMedia} />
              <div className={styles.skeletonBody}>
                <Skeleton width="45%" height="var(--space-2)" />
                <Skeleton width="85%" height="var(--space-3)" />
                <Skeleton width="55%" height="var(--space-2)" />
                <Skeleton width="65%" height="var(--space-4)" />
                <Skeleton width="100%" height="var(--space-6)" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    );
  }

  if (products.length === 0) {
    return (
      <p className={styles.empty} role="status">
        <Text tone="muted">{emptyLabel}</Text>
      </p>
    );
  }

  return (
    <ul className={gridClass} aria-label={label}>
      {products.map((product, index) => {
        const cartItem = quantities[product.id];

        return (
          <li key={product.id} className={styles.item}>
            <ProductCard
              product={product}
              ratingLabel={ratingLabel}
              addLabel={addLabel}
              soldOutLabel={soldOutLabel}
              variant={variant}
              rank={showRank ? index + 1 : undefined}
              viewLabel={viewLabel}
              quantity={cartItem?.quantity ?? 0}
              maxQuantity={cartItem?.maxQuantity ?? 0}
              decreaseLabel={decreaseLabel}
              increaseLabel={increaseLabel}
              onOpen={onOpen}
              onAdd={onAdd}
              onQuantityChange={onQuantityChange}
            />
          </li>
        );
      })}
    </ul>
  );
}
