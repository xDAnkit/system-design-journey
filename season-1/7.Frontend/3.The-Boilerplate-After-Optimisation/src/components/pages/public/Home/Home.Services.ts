/**
 * Layer: pages > public/Home
 * Purpose: page data for the storefront home
 * Used by: Home.Layout and Home Parts
 */

import {
  fetchHomeBestSellers,
  fetchHomeCategories,
  fetchHomeNewArrivals,
  fetchHomeTestimonials,
  fetchHomeTrending,
  getHomeContent,
} from "@/services/home";
import { listProducts, toProductSummary } from "@/services/product";
import { getSiteChrome } from "@/services/site";
import type {
  HomeCategoryCard,
  HomeData,
  HomeTestimonial,
  HomeTrendingSection,
} from "./Home.Types";
import type { ProductCategory, ProductSummary } from "@/types";

const DEAL_LIMIT = 8;

export function loadHome(): HomeData {
  const content = getHomeContent();
  const site = getSiteChrome();
  const catalog = listProducts().items;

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

  return {
    brand: site.brand,
    tagline: site.tagline,
    legal: site.legal,
    columns: site.columns,
    catalog,
    heroSlides: content.heroSlides,
    popularSearches: content.popularSearches,
    trustItems: content.trustItems,
    deals,
  };
}

export async function loadCategories(): Promise<HomeCategoryCard[]> {
  const { items } = await fetchHomeCategories();
  return items.map((item) => ({
    id: item.id,
    name: item.name,
    count: item.count,
    image: item.image.src,
    imageVariants: item.image.variants,
    caption: item.caption,
  }));
}

export async function loadBestSellers(): Promise<ProductSummary[]> {
  const { items } = await fetchHomeBestSellers();
  return items.map(toProductSummary);
}

export async function loadTrending(
  categoryId: ProductCategory,
): Promise<HomeTrendingSection> {
  const section = await fetchHomeTrending(categoryId);
  return {
    id: section.id,
    label: section.label,
    caption: section.caption,
    products: section.products.map(toProductSummary),
  };
}

export async function loadNewArrivals(): Promise<ProductSummary[]> {
  const { items } = await fetchHomeNewArrivals();
  return items.map(toProductSummary);
}

export async function loadTestimonials(): Promise<HomeTestimonial[]> {
  const { items } = await fetchHomeTestimonials();
  return items;
}
