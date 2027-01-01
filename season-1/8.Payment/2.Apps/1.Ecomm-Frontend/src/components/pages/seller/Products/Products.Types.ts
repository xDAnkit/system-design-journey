import type { ProductSummary } from "@/types";

export interface ProductsProps {
  onNavigate: (href: string) => void;
}

export interface SellerProductsData {
  products: ProductSummary[];
}
