import type {
  HeroSlide,
  ImageVariant,
  ProductCategory,
  ProductSummary,
  SiteChrome,
} from "@/types";

export interface HomeProps {
  onNavigate: (href: string) => void;
}

export interface HomeCategoryCard {
  id: ProductCategory;
  name: string;
  count: number;
  image: string;
  imageVariants?: ImageVariant[];
  caption: string;
}

export interface HomeTrustItem {
  id: string;
  title: string;
  detail: string;
}

export interface HomeTrendingSection {
  id: ProductCategory;
  label: string;
  caption: string;
  products: ProductSummary[];
}

export interface HomeDealItem {
  id: string;
  name: string;
  discount: number;
  href: string;
}

export interface HomeTestimonial {
  id: string;
  quote: string;
  name: string;
  role: string;
  location: string;
  rating: number;
  purchase: string;
}

export interface HomeData extends SiteChrome {
  catalog: ProductSummary[];
  heroSlides: HeroSlide[];
  categories: HomeCategoryCard[];
  popularSearches: string[];
  trustItems: HomeTrustItem[];
  deals: HomeDealItem[];
  bestSellers: ProductSummary[];
  newArrivals: ProductSummary[];
  trending: HomeTrendingSection[];
  testimonials: HomeTestimonial[];
}
