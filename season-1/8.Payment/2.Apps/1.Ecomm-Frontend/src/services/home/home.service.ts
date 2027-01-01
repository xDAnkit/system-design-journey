import { request } from "@/services/http";
import type {
  HomeApiCategorySection,
  HomeApiProductList,
  HomeApiResponse,
  HomeApiTestimonialList,
  HomeApiTrendingSection,
} from "./home.types";

/**
 * GET API reads for the home page.
 * /api/home.json loads at boot for above-fold content.
 * Section files load on scroll and are cached per path.
 */
let cache: HomeApiResponse | null = null;
const sectionCache = new Map<string, Promise<unknown>>();

export async function preloadHome(): Promise<void> {
  cache = await request<HomeApiResponse>("/api/home.json");
}

export function getHomeContent(): HomeApiResponse {
  if (!cache) throw new Error("Home API data is not loaded yet");
  return cache;
}

function requestOnce<T>(path: string): Promise<T> {
  const hit = sectionCache.get(path);
  if (hit) return hit as Promise<T>;

  const pending = request<T>(path).catch((error: unknown) => {
    sectionCache.delete(path);
    throw error;
  });
  sectionCache.set(path, pending);
  return pending;
}

export function fetchHomeCategories(): Promise<HomeApiCategorySection> {
  return requestOnce<HomeApiCategorySection>("/api/home-categories.json");
}

export function fetchHomeBestSellers(): Promise<HomeApiProductList> {
  return requestOnce<HomeApiProductList>("/api/home-best-sellers.json");
}

export function fetchHomeTrending(
  categoryId: string,
): Promise<HomeApiTrendingSection> {
  return requestOnce<HomeApiTrendingSection>(
    `/api/home-trending/${categoryId}.json`,
  );
}

export function fetchHomeNewArrivals(): Promise<HomeApiProductList> {
  return requestOnce<HomeApiProductList>("/api/home-new-arrivals.json");
}

export function fetchHomeTestimonials(): Promise<HomeApiTestimonialList> {
  return requestOnce<HomeApiTestimonialList>("/api/home-testimonials.json");
}
