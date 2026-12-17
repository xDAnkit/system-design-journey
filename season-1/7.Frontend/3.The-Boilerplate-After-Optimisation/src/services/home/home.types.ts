import type { HeroSlide, ImageAsset, ProductCategory } from "@/types";

export interface HomeApiTrustItem {
  id: string;
  title: string;
  detail: string;
}

export interface HomeApiCategoryCopy {
  id: ProductCategory;
  caption: string;
}

export interface HomeApiTrendingCopy {
  id: ProductCategory;
  label: string;
  caption: string;
}

export interface HomeApiTestimonial {
  id: string;
  quote: string;
  name: string;
  role: string;
  location: string;
  rating: number;
  purchase: string;
}

export interface HomeApiCategory {
  id: ProductCategory;
  name: string;
  count: number;
  image: ImageAsset;
}

export interface HomeApiHeroSlide extends HeroSlide {
  image: ImageAsset;
}

export interface HomeApiResponse {
  heroSlides: HomeApiHeroSlide[];
  categories: HomeApiCategory[];
  popularSearches: string[];
  trustItems: HomeApiTrustItem[];
  categoryCopy: HomeApiCategoryCopy[];
  trendingCopy: HomeApiTrendingCopy[];
  testimonials: HomeApiTestimonial[];
}
