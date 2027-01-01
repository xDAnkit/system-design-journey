import type { ProductSummary } from "@/types";

export interface ProductsProps {
  onNavigate: (href: string) => void;
}

export interface AdminProductsData {
  items: ProductSummary[];
  totalCount: number;
}
