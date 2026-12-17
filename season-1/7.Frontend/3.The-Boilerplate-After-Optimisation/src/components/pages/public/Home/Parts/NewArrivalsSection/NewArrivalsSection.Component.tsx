/**
 * Layer: pages > public/Home > Parts
 * Purpose: new arrivals grid fetched from the home API on scroll
 * Used by: Home.Layout
 */

import { useEffect, useState } from "react";
import { Button, Heading, Text } from "@/components/atoms";
import { ProductGrid } from "@/components/organisms";
import { cx } from "@/utils/ClassNames";
import type { ProductSummary } from "@/types";
import type { NewArrivalsSectionProps } from "./NewArrivalsSection.Types";
import styles from "./NewArrivalsSection.Styles.module.css";

export function NewArrivalsSection({
  load,
  quantities,
  onOpen,
  onAdd,
  onQuantityChange,
  onNavigate,
}: NewArrivalsSectionProps) {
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
      className={cx(styles.section, styles.spotlightAlt)}
      aria-label="New arrivals"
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
            Arriving in 10 minutes
          </Text>
          <Heading level={2} size="lg">
            New arrivals
          </Heading>
          <Text size="sm" tone="muted">
            The latest drops across tech, style, home, beauty and grocery.
          </Text>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onNavigate("/catalog?q=new")}
        >
          Shop all new arrivals
        </Button>
      </div>

      {products === null ? (
        failed ? (
          <div className={styles.state} role="status" aria-busy="true">
            <Text size="sm" tone="muted">
              Could not load new arrivals.
            </Text>
          </div>
        ) : (
          <ProductGrid
            {...gridProps}
            products={[]}
            label="New arrivals"
            emptyLabel="No new arrivals yet."
            loading
            loadingLabel="Loading new arrivals"
            variant="overlay"
            viewLabel="View details"
          />
        )
      ) : (
        <ProductGrid
          {...gridProps}
          products={products}
          label="New arrivals"
          emptyLabel="No new arrivals yet."
          variant="overlay"
          viewLabel="View details"
        />
      )}
    </section>
  );
}
