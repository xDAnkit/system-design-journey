/**
 * Layer: pages > public/Home > Parts
 * Purpose: category grid fetched from the home categories API on scroll
 * Used by: Home.Layout
 */

import { useEffect, useState } from "react";
import { Button, Heading, Image, Spinner, Text } from "@/components/atoms";
import type { HomeCategoryCard } from "../../Home.Types";
import type { CategoriesSectionProps } from "./CategoriesSection.Types";
import styles from "./CategoriesSection.Styles.module.css";

export function CategoriesSection({
  load,
  onNavigate,
}: CategoriesSectionProps) {
  const [categories, setCategories] = useState<HomeCategoryCard[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    load()
      .then((items) => {
        if (active) setCategories(items);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [load]);

  return (
    <section className={styles.section} aria-label="Shop by category">
      <div className={styles.sectionHead}>
        <div className={styles.sectionTitleGroup}>
          <Text
            as="p"
            size="xs"
            tone="brand"
            weight="bold"
            className={styles.eyebrow}
          >
            Quick commerce
          </Text>
          <Heading level={2} size="lg">
            Shop by category
          </Heading>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onNavigate("/catalog")}
        >
          View all products
        </Button>
      </div>

      {categories === null ? (
        <div className={styles.state} role="status" aria-busy="true">
          {failed ? (
            <Text size="sm" tone="muted">
              Could not load categories.
            </Text>
          ) : (
            <Spinner size="md" label="Loading categories" />
          )}
        </div>
      ) : (
        <div className={styles.categoryGrid}>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={styles.categoryCard}
              onClick={() => onNavigate(`/catalog?category=${category.id}`)}
            >
              <span className={styles.categoryArt}>
                <Image
                  src={category.image}
                  variants={category.imageVariants}
                  alt=""
                  ratio="square"
                />
              </span>
              <span className={styles.categoryBody}>
                <span className={styles.categoryName}>{category.name}</span>
                <span className={styles.categoryCount}>
                  {category.count} products
                </span>
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
