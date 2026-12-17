/**
 * Layer: pages > public/Home
 * Purpose: storefront home with hero slider, search, categories and product sections
 * Used by: App
 */

import { useRef, useState } from "react";
import { Avatar, Button, Heading, Image, Text } from "@/components/atoms";
import { SearchBox } from "@/components/molecules";
import {
  Footer,
  Header,
  HeroBanner,
  ProductGrid,
} from "@/components/organisms";
import { MainLayout } from "@/components/templates";
import { useAuth, useCart, useToast } from "@/context";
import { searchProducts } from "@/services/product";
import { cx } from "@/utils/ClassNames";
import { accountLabel, roleHomePath } from "@/utils";
import type { AutoCompleteItem } from "@/components/organisms";
import type { ProductCardVariant, ProductSummary } from "@/types";
import type { HomeProps } from "./Home.Types";
import { loadHome } from "./Home.Services";
import styles from "./Home.Styles.module.css";

const SUGGESTION_LIMIT = 6;

const CATEGORY_LABEL = {
  electronics: "Electronics",
  fashion: "Fashion",
  home: "Home",
  beauty: "Beauty",
  grocery: "Grocery",
} as const;

export function Home({ onNavigate }: HomeProps) {
  const { user, signOut } = useAuth();
  const { lines, itemCount, addLine, changeQuantity, removeLine } = useCart();
  const { show } = useToast();
  const [query, setQuery] = useState("");
  const [testimonialScroll, setTestimonialScroll] = useState({
    prev: false,
    next: true,
  });
  const testimonialTrackRef = useRef<HTMLDivElement>(null);
  const {
    brand,
    tagline,
    legal,
    columns,
    catalog,
    heroSlides,
    categories,
    popularSearches,
    trustItems,
    deals,
    bestSellers,
    newArrivals,
    trending,
    testimonials,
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

  function handleTestimonialScroll() {
    const track = testimonialTrackRef.current;
    if (!track) return;
    const prev = track.scrollLeft > 0;
    const next =
      Math.ceil(track.scrollLeft + track.clientWidth) < track.scrollWidth;
    setTestimonialScroll((current) =>
      current.prev === prev && current.next === next ? current : { prev, next },
    );
  }

  function scrollTestimonials(direction: -1 | 1) {
    const track = testimonialTrackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>("[data-testimonial-card]");
    if (!card) return;
    const gap =
      Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
    track.scrollBy({
      left: direction * (card.offsetWidth + gap),
      behavior: "smooth",
    });
  }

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

  function renderProductGrid(
    products: ProductSummary[],
    label: string,
    emptyLabel: string,
    options?: {
      variant?: ProductCardVariant;
      showRank?: boolean;
      viewLabel?: string;
    },
  ) {
    const { variant = "standard", showRank, viewLabel } = options ?? {};

    return (
      <ProductGrid
        products={products}
        label={label}
        emptyLabel={emptyLabel}
        ratingLabel="Rating"
        addLabel="Add to cart"
        soldOutLabel="Sold out"
        viewLabel={viewLabel}
        variant={variant}
        showRank={showRank}
        quantities={quantities}
        decreaseLabel="Decrease quantity"
        increaseLabel="Increase quantity"
        onOpen={(id) => onNavigate(`/product/${id}`)}
        onAdd={handleAdd}
        onQuantityChange={handleQuantityChange}
      />
    );
  }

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
            onNavigate(user ? roleHomePath(user.role) : "/signin")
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
        </section>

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
          {renderProductGrid(
            bestSellers,
            "Best sellers",
            "No best sellers yet.",
            {
              variant: "horizontal",
              showRank: true,
            },
          )}
        </section>

        {trending.map((section) => (
          <section
            key={section.id}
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
            {renderProductGrid(
              section.products,
              `Trending in ${section.label}`,
              `No trending products in ${section.label}.`,
              { variant: "compact" },
            )}
          </section>
        ))}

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
          {renderProductGrid(
            newArrivals,
            "New arrivals",
            "No new arrivals yet.",
            {
              variant: "overlay",
              viewLabel: "View details",
            },
          )}
        </section>

        <section
          className={cx(styles.section, styles.testimonialSection)}
          aria-label="Customer testimonials"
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
                Customer stories
              </Text>
              <Heading level={2} size="lg">
                Trusted by everyday shoppers
              </Heading>
              <Text size="sm" tone="muted">
                Real feedback from verified buyers across India on products,
                delivery and support.
              </Text>
            </div>

            <div className={styles.testimonialControls}>
              <div className={styles.testimonialScore}>
                <span className={styles.testimonialScoreValue}>4.8</span>
                <span className={styles.testimonialScoreMeta}>
                  <span
                    className={styles.testimonialScoreStars}
                    aria-hidden="true"
                  >
                    ★★★★★
                  </span>
                  <span>Verified buyer rating</span>
                </span>
              </div>
              <div className={styles.testimonialArrows}>
                <button
                  type="button"
                  className={styles.testimonialArrow}
                  aria-label="Previous testimonials"
                  onClick={() => scrollTestimonials(-1)}
                  disabled={!testimonialScroll.prev}
                >
                  ←
                </button>
                <button
                  type="button"
                  className={styles.testimonialArrow}
                  aria-label="Next testimonials"
                  onClick={() => scrollTestimonials(1)}
                  disabled={!testimonialScroll.next}
                >
                  →
                </button>
              </div>
            </div>
          </div>

          <div
            ref={testimonialTrackRef}
            className={styles.testimonialTrack}
            role="region"
            aria-label="Customer reviews carousel"
            tabIndex={0}
            onScroll={handleTestimonialScroll}
          >
            {testimonials.map((item) => (
              <article
                key={item.id}
                className={styles.testimonialCard}
                data-testimonial-card
              >
                <div className={styles.testimonialTop}>
                  <span
                    className={styles.testimonialQuoteMark}
                    aria-hidden="true"
                  >
                    “
                  </span>
                  <span
                    className={styles.testimonialStars}
                    aria-label={`${item.rating} out of 5 stars`}
                  >
                    {"★".repeat(item.rating)}
                    <span
                      className={styles.testimonialStarsMuted}
                      aria-hidden="true"
                    >
                      {"★".repeat(5 - item.rating)}
                    </span>
                  </span>
                </div>

                <p className={styles.testimonialQuote}>{item.quote}</p>

                <div className={styles.testimonialFooter}>
                  <Avatar name={item.name} size="md" />
                  <div className={styles.testimonialPerson}>
                    <p className={styles.testimonialName}>{item.name}</p>
                    <p className={styles.testimonialMeta}>
                      {item.role}, {item.location}
                    </p>
                  </div>
                </div>

                <div className={styles.testimonialProof}>
                  <span className={styles.testimonialVerified}>
                    ✓ Verified buyer
                  </span>
                  <span className={styles.testimonialPurchase}>
                    Purchased: {item.purchase}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
