/**
 * Layer: pages > customer/Catalog/ProductList
 * Purpose: filter, sort and page through the catalog
 * Used by: App
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { Heading, Text } from "@/components/atoms";
import { Pagination } from "@/components/molecules";
import {
  FilterPanel,
  Footer,
  Header,
  ProductGrid,
  SortBar,
} from "@/components/organisms";
import { MainLayout } from "@/components/templates";
import { useAuth, useCart, useToast } from "@/context";
import { searchProducts } from "@/services/product";
import { accountLabel, roleHomePath } from "@/utils";
import type { AutoCompleteItem } from "@/components/organisms";
import type { ProductCategory } from "@/types";
import type { PriceBand, ProductListProps, SortKey } from "./ProductList.Types";
import { loadCatalog, readCatalogQuery } from "./ProductList.Services";
import styles from "./ProductList.Styles.module.css";

const DEFAULT_PAGE_SIZE = 8;
const PAGE_SIZE_OPTIONS = [8, 12, 16, 24];
const SUGGESTION_LIMIT = 6;
const SEARCH_DELAY_MS = 450;

const CATEGORY_LABEL: Record<ProductCategory, string> = {
  electronics: "Electronics",
  fashion: "Fashion",
  home: "Home",
  beauty: "Beauty",
  grocery: "Grocery",
};

const PRICE_BANDS: PriceBand[] = [
  { value: "any", label: "Any price", min: 0, max: Number.POSITIVE_INFINITY },
  { value: "under1000", label: "Under 1,000", min: 0, max: 1000 },
  { value: "mid", label: "1,000 to 5,000", min: 1000, max: 5000 },
  {
    value: "above5000",
    label: "Above 5,000",
    min: 5000,
    max: Number.POSITIVE_INFINITY,
  },
];

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price low to high" },
  { value: "price-desc", label: "Price high to low" },
  { value: "rating", label: "Top rated" },
];

export function ProductList({ onNavigate, search }: ProductListProps) {
  const { user, signOut } = useAuth();
  const { lines, itemCount, addLine, changeQuantity, removeLine } = useCart();
  const { show } = useToast();
  const initial = readCatalogQuery(search);
  const [draftQuery, setDraftQuery] = useState(initial.query);
  const [appliedQuery, setAppliedQuery] = useState(initial.query);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() =>
    initial.category ? [initial.category] : [],
  );
  const [bandValue, setBandValue] = useState("any");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>("featured");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimer = useRef<number | undefined>(undefined);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const {
    brand,
    tagline,
    legal,
    columns,
    products: catalog,
    categories: categoryOptions,
  } = loadCatalog();
  const quantities = Object.fromEntries(
    lines.map((line) => [
      line.product.id,
      { quantity: line.quantity, maxQuantity: line.maxQuantity },
    ]),
  );

  useEffect(() => {
    const next = readCatalogQuery(search);
    setDraftQuery(next.query);
    setAppliedQuery(next.query);
    setSelectedCategories(next.category ? [next.category] : []);
    setPage(1);
  }, [search]);

  useEffect(
    () => () => {
      if (searchTimer.current !== undefined)
        window.clearTimeout(searchTimer.current);
    },
    [],
  );

  const visible = useMemo(() => {
    const band =
      PRICE_BANDS.find((item) => item.value === bandValue) ?? PRICE_BANDS[0];

    const filtered = catalog.filter((product) => {
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(product.category)
      ) {
        return false;
      }
      if (product.price < band.min || product.price >= band.max) return false;
      if (inStockOnly && !product.inStock) return false;
      return true;
    });

    const matches = searchProducts(filtered, appliedQuery);
    const sorted = [...matches];
    if (sort === "price-asc")
      sorted.sort((left, right) => left.price - right.price);
    if (sort === "price-desc")
      sorted.sort((left, right) => right.price - left.price);
    if (sort === "rating")
      sorted.sort((left, right) => right.rating - left.rating);
    return sorted;
  }, [appliedQuery, bandValue, catalog, inStockOnly, selectedCategories, sort]);

  const searchSuggestions = useMemo<AutoCompleteItem[]>(() => {
    const needle = draftQuery.trim();
    if (!needle) return [];

    return searchProducts(catalog, needle)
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
      }));
  }, [catalog, draftQuery]);

  const totalPages = Math.max(1, Math.ceil(visible.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const rangeStart =
    visible.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const rangeEnd = Math.min(visible.length, currentPage * pageSize);
  const pageRows = visible.slice(
    rangeStart === 0 ? 0 : rangeStart - 1,
    rangeEnd,
  );
  const countText = isSearching
    ? appliedQuery
      ? `Searching for "${appliedQuery}"...`
      : "Loading products..."
    : visible.length === 0
      ? appliedQuery
        ? `0 results for "${appliedQuery}"`
        : "0 products"
      : `Showing ${rangeStart}-${rangeEnd} of ${visible.length} product${
          visible.length === 1 ? "" : "s"
        }${appliedQuery ? ` for "${appliedQuery}"` : ""}`;

  function toggleCategory(value: string) {
    setSelectedCategories((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    );
    setPage(1);
  }

  function clearFilters() {
    setSelectedCategories([]);
    setBandValue("any");
    setInStockOnly(false);
    setPage(1);
  }

  function scrollToResults() {
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handlePageChange(nextPage: number) {
    setPage(nextPage);
    scrollToResults();
  }

  function handlePageSizeChange(nextSize: number) {
    setPageSize(nextSize);
    setPage(1);
    scrollToResults();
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

  function startSearchLoading() {
    if (searchTimer.current !== undefined)
      window.clearTimeout(searchTimer.current);
    setIsSearching(true);
    searchTimer.current = window.setTimeout(() => {
      searchTimer.current = undefined;
      setIsSearching(false);
    }, SEARCH_DELAY_MS);
  }

  function handleSearchClear() {
    if (searchTimer.current !== undefined) {
      window.clearTimeout(searchTimer.current);
      searchTimer.current = undefined;
    }
    const hadApplied = appliedQuery.trim().length > 0;
    setDraftQuery("");
    setAppliedQuery("");
    setIsSearching(false);
    setPage(1);
    if (hadApplied) onNavigate("/catalog");
  }

  function handleSearchSubmit(value: string) {
    const nextQuery = value.trim();
    if (!nextQuery) {
      handleSearchClear();
      return;
    }

    setDraftQuery(nextQuery);
    setAppliedQuery(nextQuery);
    setPage(1);
    startSearchLoading();
    onNavigate(`/catalog?q=${encodeURIComponent(nextQuery)}`);
  }

  function handleSignOut() {
    signOut();
    show("Signed out.", "info");
    onNavigate("/");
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
          searchValue={draftQuery}
          searchLabel="Search products"
          searchPlaceholder="Search for anything you need"
          searchSubmitLabel="Search"
          searchSuggestions={searchSuggestions}
          onSearch={setDraftQuery}
          onSearchSubmit={handleSearchSubmit}
          onSearchClear={handleSearchClear}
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
        <section className={styles.hero} aria-label="Catalog overview">
          <div className={styles.heroContent}>
            <span className={styles.eyebrow}>10 minute delivery</span>
            <Heading level={1} size="lg">
              Everything you need, in 10 minutes
            </Heading>
            <Text size="md" tone="muted">
              Browse {catalog.length} products across {categoryOptions.length}{" "}
              categories. Search, filter and add to cart for fast delivery from
              a store near you.
            </Text>
            <ul className={styles.heroPoints}>
              <li>Delivery in 10 minutes</li>
              <li>Free delivery over Rs 199</li>
              <li>Easy 7 day returns</li>
            </ul>
          </div>
          <div className={styles.heroStat} aria-hidden="true">
            <span className={styles.heroStatValue}>{catalog.length}</span>
            <span className={styles.heroStatLabel}>products live</span>
          </div>
        </section>

        <div className={styles.layout}>
          <div className={styles.filters}>
            <FilterPanel
              label="Filters"
              categoriesLabel="Category"
              categories={categoryOptions}
              selectedCategories={selectedCategories}
              onToggleCategory={toggleCategory}
              priceLabel="Price"
              priceOptions={PRICE_BANDS.map((item) => ({
                value: item.value,
                label: item.label,
              }))}
              selectedPrice={bandValue}
              onSelectPrice={(value) => {
                setBandValue(value);
                setPage(1);
              }}
              stockLabel="In stock only"
              inStockOnly={inStockOnly}
              onToggleStock={(checked) => {
                setInStockOnly(checked);
                setPage(1);
              }}
              clearLabel="Clear filters"
              onClear={clearFilters}
            />
          </div>

          <div className={styles.results} ref={resultsRef}>
            <SortBar
              label="Results"
              countText={countText}
              sortLabel="Sort by"
              value={sort}
              options={SORT_OPTIONS}
              onChange={(value) => {
                setSort(value as SortKey);
                setPage(1);
              }}
            />

            <ProductGrid
              products={pageRows}
              label="Products"
              emptyLabel={
                appliedQuery
                  ? `No products found for "${appliedQuery}". Try a different keyword.`
                  : "No products match those filters."
              }
              ratingLabel="Rating"
              addLabel="Add to cart"
              soldOutLabel="Sold out"
              quantities={quantities}
              decreaseLabel="Decrease quantity"
              increaseLabel="Increase quantity"
              loading={isSearching}
              loadingLabel={
                appliedQuery
                  ? `Loading results for ${appliedQuery}`
                  : "Loading products"
              }
              onOpen={(id) => onNavigate(`/product/${id}`)}
              onAdd={handleAdd}
              onQuantityChange={handleQuantityChange}
            />

            {isSearching || totalPages <= 1 ? null : (
              <Pagination
                page={currentPage}
                totalPages={totalPages}
                label="Catalog pages"
                previousLabel="Previous page"
                nextLabel="Next page"
                onChange={handlePageChange}
                pageSize={pageSize}
                pageSizeOptions={PAGE_SIZE_OPTIONS}
                pageSizeLabel="Per page"
                onPageSizeChange={handlePageSizeChange}
              />
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
