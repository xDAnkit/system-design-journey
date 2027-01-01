import type { ProductSummary, SiteChrome } from "@/types";

export interface ProductListProps {
  onNavigate: (href: string) => void;
  search?: string;
}

export interface PriceBand {
  value: string;
  label: string;
  min: number;
  max: number;
}

export type SortKey = "featured" | "price-asc" | "price-desc" | "rating";

export interface CatalogCategory {
  value: string;
  label: string;
  count: number;
}

export interface CatalogData extends SiteChrome {
  products: ProductSummary[];
  categories: CatalogCategory[];
}
