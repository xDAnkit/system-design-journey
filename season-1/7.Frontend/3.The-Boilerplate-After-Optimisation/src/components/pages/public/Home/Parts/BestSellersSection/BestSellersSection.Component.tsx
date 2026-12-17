/**
 * Layer: pages > public/Home > Parts
 * Purpose: best sellers grid fetched from the home API on scroll
 * Used by: Home.Layout
 */

import { useEffect, useState } from "react";
import { Button, Heading, Text } from "@/components/atoms";
import { ProductGrid } from "@/components/organisms";
import { cx } from "@/utils/ClassNames";
import type { ProductSummary } from "@/types";
import type { BestSellersSectionProps } from "./BestSellersSection.Types";
import styles from "./BestSellersSection.Styles.module.css";

export function BestSellersSection({
  load,
  quantities,
  onOpen,
  onAdd,
  onQuantityChange,
  onNavigate,
}: BestSellersSectionProps) {
  const [products, setProducts] = useState<ProductSummary[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    load()
      .then((items) => {
        if (active) setProducts(items);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [load]);

  const gridProps = {
    ratingLabel: "Rating",
    addLabel: "Add to cart",
    soldOutLabel: "Sold out",
    quantities,
    decreaseLabel: "Decrease quantity",
    increaseLabel: "Increase quantity",
    onOpen,
    onAdd,
    onQuantityChange,
  };

  return (
    <section
      className={cx(styles.section, styles.spotlight)}
      aria-label="Best sellers"
    >
      <div className={styles.sectionHead}>
        <div className={styles.sectionTitleGroup}>
          <Text
            as="p"
            size="xs"
            tone="brand"
            weight="bold"
            className={styles.eyebrow}
          >
            Loved by shoppers
          </Text>
          <Heading level={2} size="lg">
            Best sellers
          </Heading>
          <Text size="sm" tone="muted">
            Most ordered picks across every category, updated weekly.
          </Text>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onNavigate("/catalog?q=bestseller")}
        >
          Shop all best sellers
        </Button>
      </div>

      {products === null ? (
        failed ? (
          <div className={styles.state} role="status" aria-busy="true">
            <Text size="sm" tone="muted">
              Could not load best sellers.
            </Text>
          </div>
        ) : (
          <ProductGrid
            {...gridProps}
            products={[]}
            label="Best sellers"
            emptyLabel="No best sellers yet."
            loading
            loadingLabel="Loading best sellers"
            variant="horizontal"
            showRank
          />
        )
      ) : (
        <ProductGrid
          {...gridProps}
          products={products}
          label="Best sellers"
          emptyLabel="No best sellers yet."
          variant="horizontal"
          showRank
        />
      )}
    </section>
  );
}
