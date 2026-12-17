import type { ApiProduct } from "@/services/product";
import type { HeroSlide, ImageAsset, ProductCategory } from "@/types";

export interface HomeApiTrustItem {
  id: string;
  title: string;
  detail: string;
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

export interface HomeApiHeroSlide extends HeroSlide {
  image: ImageAsset;
}

export interface HomeApiResponse {
  heroSlides: HomeApiHeroSlide[];
  popularSearches: string[];
  trustItems: HomeApiTrustItem[];
}

export interface HomeApiCategoryCard {
  id: ProductCategory;
  name: string;
  count: number;
  image: ImageAsset;
  caption: string;
}

export interface HomeApiCategorySection {
  items: HomeApiCategoryCard[];
}

export interface HomeApiProductList {
  items: ApiProduct[];
}

export interface HomeApiTrendingSection {
  id: ProductCategory;
  label: string;
  caption: string;
  products: ApiProduct[];
}

export interface HomeApiTestimonialList {
  items: HomeApiTestimonial[];
}
