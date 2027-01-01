import type { ImageAsset, ImageVariant, ProductCategory, ProductSummary } from "@/types";

export type Product = ProductSummary;

export interface ProductPage {
  items: ProductSummary[];
  totalCount: number;
}

export interface ApiProduct extends Omit<ProductSummary, "image" | "imageVariants"> {
  image: ImageAsset;
}

export interface ApiProductPage {
  items: ApiProduct[];
  totalCount: number;
}

export interface ProductDetailsResponse {
  product: ApiProduct;
  related: ApiProduct[];
}

export interface CategorySummary {
  id: ProductCategory;
  name: string;
  count: number;
  image: string;
  imageVariants?: ImageVariant[];
}

export interface ApiCategory {
  id: ProductCategory;
  name: string;
  count: number;
  image: ImageAsset;
}

export interface ApiCategoryList {
  items: ApiCategory[];
}
