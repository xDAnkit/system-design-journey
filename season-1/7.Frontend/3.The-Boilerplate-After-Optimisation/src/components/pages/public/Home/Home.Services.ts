/**
 * Layer: pages > public/Home
 * Purpose: page data for the storefront home
 * Used by: Home.Layout
 */

import { getHomeContent } from "@/services/home";
import { listProducts } from "@/services/product";
import { getSiteChrome } from "@/services/site";
import type { HomeData } from "./Home.Types";
import type { ProductCategory, ProductSummary } from "@/types";

const BESTSELLER_LIMIT = 8;
const NEW_ARRIVAL_LIMIT = 10;
const TRENDING_LIMIT = 5;
const DEAL_LIMIT = 8;

const CATEGORY_NAME: Record<ProductCategory, string> = {
  electronics: "Electronics",
  fashion: "Fashion",
  home: "Home and kitchen",
  beauty: "Beauty",
  grocery: "Grocery",
};

function rankProducts(items: ProductSummary[]) {
  return [...items].sort(
    (left, right) =>
      right.rating * right.reviewCount - left.rating * left.reviewCount,
  );
}

export function loadHome(): HomeData {
  const content = getHomeContent();
  const site = getSiteChrome();
  const catalog = listProducts().items;

  const categoryCards = content.categoryCopy.map((copy) => {
    const items = catalog.filter((product) => product.category === copy.id);
    const category = content.categories.find((item) => item.id === copy.id);
    const name = category?.name ?? CATEGORY_NAME[copy.id];

    return {
      id: copy.id,
      name,
      count: items.length,
      image: category?.image.src ?? "",
      imageVariants: category?.image.variants,
      caption: copy.caption,
    };
  });

  const deals = catalog
    .flatMap((product) => {
      if (
        !product.inStock ||
        !product.compareAt ||
        product.compareAt <= product.price
      ) {
        return [];
      }
      const discount = Math.round(
        (1 - product.price / product.compareAt) * 100,
      );
      return [
        {
          id: product.id,
          name: product.name,
          discount,
          href: `/product/${product.id}`,
        },
      ];
    })
    .sort((left, right) => right.discount - left.discount)
    .slice(0, DEAL_LIMIT);

  const bestSellers = catalog
    .filter((product) => product.inStock && product.tag === "bestseller")
    .sort((left, right) => right.reviewCount - left.reviewCount)
    .slice(0, BESTSELLER_LIMIT);

  const newArrivals = catalog
    .filter((product) => product.inStock && product.tag === "new")
    .sort((left, right) => right.reviewCount - left.reviewCount)
    .slice(0, NEW_ARRIVAL_LIMIT);

  const trending = content.trendingCopy.map((copy) => ({
    ...copy,
    products: rankProducts(
      catalog.filter(
        (product) => product.inStock && product.category === copy.id,
      ),
    ).slice(0, TRENDING_LIMIT),
  }));

  return {
    brand: site.brand,
    tagline: site.tagline,
    legal: site.legal,
    columns: site.columns,
    catalog,
    heroSlides: content.heroSlides,
    categories: categoryCards,
    popularSearches: content.popularSearches,
    trustItems: content.trustItems,
    deals,
    bestSellers,
    newArrivals,
    trending,
    testimonials: content.testimonials,
  };
}
