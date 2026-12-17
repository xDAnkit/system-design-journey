import type { ProductSummary } from "@/types";

export interface SellerProductsSectionProps {
  products: ProductSummary[];
  onNavigate: (href: string) => void;
}
