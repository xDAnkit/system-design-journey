import type { ImageVariant } from "./image.types";

export type ProductCategory =
  | "electronics"
  | "fashion"
  | "home"
  | "beauty"
  | "grocery";

export type ProductTag = "new" | "bestseller" | "limited";

export type ProductCardVariant =
  | "standard"
  | "compact"
  | "horizontal"
  | "overlay";

export interface ProductSummary {
  id: string;
  name: string;
  brand: string;
  category: ProductCategory;
  price: number;
  compareAt?: number;
  rating: number;
  reviewCount: number;
  image: string;
  imageVariants?: ImageVariant[];
  inStock: boolean;
  tag?: ProductTag;
  keywords?: string[];
}
