/**
 * Layer: pages > public/Home > Parts
 * Purpose: trending products for one category fetched from the home API on scroll
 * Used by: Home.Layout
 */

import { useEffect, useState } from "react";
import { Button, Heading, Spinner, Text } from "@/components/atoms";
import { ProductGrid } from "@/components/organisms";
import { cx } from "@/utils/ClassNames";
import type { HomeTrendingSection } from "../../Home.Types";
import type { TrendingSectionProps } from "./TrendingSection.Types";
import styles from "./TrendingSection.Styles.module.css";

export function TrendingSection({
  categoryId,
  load,
  quantities,
  onOpen,
  onAdd,
  onQuantityChange,
  onNavigate,
}: TrendingSectionProps) {
  const [section, setSection] = useState<HomeTrendingSection | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    load(categoryId)
      .then((item) => {
        if (active) setSection(item);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [categoryId, load]);

  if (section === null) {
    return (
      <section
        className={cx(styles.section, styles.trendingSection)}
        aria-label="Trending products"
      >
        <div className={styles.state} role="status" aria-busy="true">
          {failed ? (
            <Text size="sm" tone="muted">
              Could not load trending products.
            </Text>
          ) : (
            <Spinner size="md" label="Loading trending products" />
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      className={cx(styles.section, styles.trendingSection)}
      aria-label={`Trending in ${section.label}`}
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
            Trending now
          </Text>
          <Heading level={2} size="lg">
            Trending in {section.label}
          </Heading>
          <Text size="sm" tone="muted">
            {section.caption}
          </Text>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onNavigate(`/catalog?category=${section.id}`)}
        >
          View all {section.label.toLowerCase()}
        </Button>
      </div>

      <ProductGrid
        products={section.products}
        label={`Trending in ${section.label}`}
        emptyLabel={`No trending products in ${section.label}.`}
        ratingLabel="Rating"
        addLabel="Add to cart"
        soldOutLabel="Sold out"
        variant="compact"
        quantities={quantities}
        decreaseLabel="Decrease quantity"
        increaseLabel="Increase quantity"
        onOpen={onOpen}
        onAdd={onAdd}
        onQuantityChange={onQuantityChange}
      />
    </section>
  );
}
