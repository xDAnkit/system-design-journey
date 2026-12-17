import type { ProductSummary, SiteChrome } from "@/types";

export interface ProductDetailsProps {
  onNavigate: (href: string) => void;
  params?: Record<string, string | undefined>;
}

export interface ProductColorOption {
  value: string;
  label: string;
  hex: string;
}

export interface ProductDetailsData extends SiteChrome {
  product: ProductSummary | null;
  related: ProductSummary[];
  colors: ProductColorOption[];
}
