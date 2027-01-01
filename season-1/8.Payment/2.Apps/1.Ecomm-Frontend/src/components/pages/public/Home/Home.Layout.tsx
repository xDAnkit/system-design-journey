/**
 * Layer: pages > public/Home
 * Purpose: storefront home with hero, search and lazy loaded sections
 * Used by: App
 */

import { useState } from "react";
import { Heading, Text } from "@/components/atoms";
import { SearchBox } from "@/components/molecules";
import { Footer, Header, HeroBanner } from "@/components/organisms";
import { LazyVisible, MainLayout } from "@/components/templates";
import { useAuth, useCart, useToast } from "@/context";
import { createLazyComponent } from "@/services/lazy";
import { searchProducts } from "@/services/product";
import { cx } from "@/utils/ClassNames";
import { accountLabel, roleHomePath } from "@/utils";
import type { AutoCompleteItem } from "@/components/organisms";
import type { ProductCategory } from "@/types";
import type { CategoriesSectionProps } from "./Parts/CategoriesSection";
import type { BestSellersSectionProps } from "./Parts/BestSellersSection";
import type { TrendingSectionProps } from "./Parts/TrendingSection";
import type { NewArrivalsSectionProps } from "./Parts/NewArrivalsSection";
import type { TestimonialsSectionProps } from "./Parts/TestimonialsSection";
import type { HomeProps } from "./Home.Types";
import {
  loadBestSellers,
  loadCategories,
  loadHome,
  loadNewArrivals,
  loadTestimonials,
  loadTrending,
} from "./Home.Services";
import styles from "./Home.Styles.module.css";

const SUGGESTION_LIMIT = 6;

const TRENDING_CATEGORIES: ProductCategory[] = [
  "electronics",
  "fashion",
  "home",
  "beauty",
  "grocery",
];

const CATEGORY_LABEL = {
  electronics: "Electronics",
  fashion: "Fashion",
  home: "Home",
  beauty: "Beauty",
  grocery: "Grocery",
} as const;

const categoriesSection = createLazyComponent<CategoriesSectionProps>(
  "home.categories",
  () =>
    import("./Parts/CategoriesSection").then((module) => ({
      default: module.CategoriesSection,
    })),
);

const bestSellersSection = createLazyComponent<BestSellersSectionProps>(
  "home.bestSellers",
  () =>
    import("./Parts/BestSellersSection").then((module) => ({
      default: module.BestSellersSection,
    })),
);

const trendingSection = createLazyComponent<TrendingSectionProps>(
  "home.trending",
  () =>
    import("./Parts/TrendingSection").then((module) => ({
      default: module.TrendingSection,
    })),
);

const newArrivalsSection = createLazyComponent<NewArrivalsSectionProps>(
  "home.newArrivals",
  () =>
    import("./Parts/NewArrivalsSection").then((module) => ({
      default: module.NewArrivalsSection,
    })),
);

const testimonialsSection = createLazyComponent<TestimonialsSectionProps>(
  "home.testimonials",
  () =>
    import("./Parts/TestimonialsSection").then((module) => ({
      default: module.TestimonialsSection,
    })),
);

export function Home({ onNavigate }: HomeProps) {
  const { user, signOut } = useAuth();
  const { lines, itemCount, addLine, changeQuantity, removeLine } = useCart();
  const { show } = useToast();
  const [query, setQuery] = useState("");
  const {
    brand,
    tagline,
    legal,
    columns,
    catalog,
    heroSlides,
    popularSearches,
    trustItems,
    deals,
  } = loadHome();

  const quantities = Object.fromEntries(
    lines.map((line) => [
      line.product.id,
      { quantity: line.quantity, maxQuantity: line.maxQuantity },
    ]),
  );

  const suggestionQuery = query.trim();
  const suggestions: AutoCompleteItem[] = suggestionQuery
    ? searchProducts(catalog, suggestionQuery)
        .slice(0, SUGGESTION_LIMIT)
        .map((product) => ({
          id: product.id,
          label: product.name,
          meta: `${product.brand} · ${CATEGORY_LABEL[product.category]}`,
          image: product.image,
          imageVariants: product.imageVariants,
          price: product.price,
          compareAt: product.compareAt,
          href: `/product/${product.id}`,
        }))
    : [];

  function handleSearchSubmit(value: string) {
    const needle = value.trim();
    onNavigate(
      needle ? `/catalog?q=${encodeURIComponent(needle)}` : "/catalog",
    );
  }

  function handleSignOut() {
    signOut();
    show("Signed out.", "info");
    onNavigate("/");
  }

  function handleOpen(productId: string) {
    onNavigate(`/product/${productId}`);
  }

  function handleAdd(productId: string) {
    const product = catalog.find((item) => item.id === productId);
    if (!product) return;
    addLine(product);
    show(`${product.name} added to cart.`, "success");
  }

  function handleQuantityChange(productId: string, nextQuantity: number) {
    const line = lines.find((item) => item.product.id === productId);
    if (!line) return;
    if (nextQuantity <= 0) {
      removeLine(line.id);
      show(`${line.product.name} removed from cart.`, "info");
      return;
    }
    changeQuantity(line.id, nextQuantity);
  }

  const productHandlers = {
    quantities,
    onOpen: handleOpen,
    onAdd: handleAdd,
    onQuantityChange: handleQuantityChange,
    onNavigate,
  };

  return (
    <MainLayout
      header={
        <Header
          brand={brand}
          cartCount={itemCount}
          cartLabel="Cart"
          accountLabel={accountLabel(user?.name)}
          accountUser={user}
          signOutLabel="Sign out"
          searchValue={query}
          searchLabel="Search products"
          searchPlaceholder="Search for anything you need"
          searchSubmitLabel="Search"
          searchSuggestions={suggestions}
          onSearch={setQuery}
          onSearchSubmit={handleSearchSubmit}
          onOpenCart={() => onNavigate("/cart")}
          onOpenAccount={() =>
            onNavigate(user ? roleHomePath(user.role) : "/pay/login")
          }
          onSignOut={handleSignOut}
        />
      }
      footer={
        <Footer
          brand={brand}
          tagline={tagline}
          columns={columns}
          legal={legal}
        />
      }
    >
      <div className={styles.root}>
        <HeroBanner
          slides={heroSlides}
          label="Featured promotions"
          previousLabel="Previous slide"
          nextLabel="Next slide"
          dotsLabel="Go to slide"
          pauseLabel="Pause slideshow"
          playLabel="Play slideshow"
          onNavigate={onNavigate}
        />

        {deals.length > 0 ? (
          <section className={styles.dealTicker} aria-label="Today's deals">
            <div className={styles.tickerLead}>
              <span className={styles.tickerPulse} aria-hidden="true" />
              <span>Deal drop</span>
            </div>
            <div className={styles.tickerViewport}>
              <div className={styles.tickerTrack}>
                {deals.map((deal) => (
                  <button
                    key={deal.id}
                    type="button"
                    className={styles.tickerItem}
                    onClick={() => onNavigate(deal.href)}
                  >
                    <span className={styles.tickerName}>{deal.name}</span>
                    <span className={styles.tickerDiscount}>
                      {deal.discount}% off
                    </span>
                  </button>
                ))}
                {deals.map((deal) => (
                  <span
                    key={`${deal.id}-clone`}
                    className={cx(styles.tickerItem, styles.tickerClone)}
                    aria-hidden="true"
                  >
                    <span className={styles.tickerName}>{deal.name}</span>
                    <span className={styles.tickerDiscount}>
                      {deal.discount}% off
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <section className={styles.searchBand} aria-label="Product search">
          <div className={styles.searchCopy}>
            <Text
              as="p"
              size="xs"
              tone="brand"
              weight="bold"
              className={styles.eyebrow}
            >
              Delivery in 10 minutes
            </Text>
            <Heading level={2} size="md">
              What do you need in the next 10 minutes?
            </Heading>
            <Text size="sm" tone="muted">
              Search electronics, fashion, home, beauty and grocery. We deliver
              from a store near you.
            </Text>
          </div>

          <div className={styles.searchArea}>
            <SearchBox
              value={query}
              label="Search products"
              placeholder="Search for anything you need"
              submitLabel="Search"
              onChange={setQuery}
              onSubmit={handleSearchSubmit}
              onClear={() => setQuery("")}
            />
            <div className={styles.searchChips}>
              <span className={styles.searchChipsLabel}>Popular:</span>
              {popularSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  className={styles.searchChip}
                  onClick={() =>
                    onNavigate(`/catalog?q=${encodeURIComponent(term)}`)
                  }
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.trustStrip} aria-label="Store benefits">
          {trustItems.map((item) => (
            <div key={item.id} className={styles.trustItem}>
              <span className={styles.trustMark} aria-hidden="true">
                ✓
              </span>
              <div className={styles.trustText}>
                <Text as="p" size="sm" weight="bold">
                  {item.title}
                </Text>
                <Text as="p" size="xs" tone="muted">
                  {item.detail}
                </Text>
              </div>
            </div>
          ))}
        </section>

        <LazyVisible
          cached={categoriesSection.cached}
          load={categoriesSection.load}
          componentProps={{ load: loadCategories, onNavigate }}
          loadingLabel="Loading categories"
          variant="cards"
        />

        <LazyVisible
          cached={bestSellersSection.cached}
          load={bestSellersSection.load}
          componentProps={{ ...productHandlers, load: loadBestSellers }}
          loadingLabel="Loading best sellers"
        />

        {TRENDING_CATEGORIES.map((categoryId) => (
          <LazyVisible
            key={categoryId}
            cached={trendingSection.cached}
            load={trendingSection.load}
            componentProps={{
              ...productHandlers,
              categoryId,
              load: loadTrending,
            }}
            loadingLabel="Loading trending products"
          />
        ))}

        <LazyVisible
          cached={newArrivalsSection.cached}
          load={newArrivalsSection.load}
          componentProps={{ ...productHandlers, load: loadNewArrivals }}
          loadingLabel="Loading new arrivals"
        />

        <LazyVisible
          cached={testimonialsSection.cached}
          load={testimonialsSection.load}
          componentProps={{ load: loadTestimonials }}
          loadingLabel="Loading customer testimonials"
        />
      </div>
    </MainLayout>
  );
}
