import type { ProductCardVariant, ProductSummary } from "@/types";

export interface ProductQuantity {
  quantity: number;
  maxQuantity: number;
}

export interface ProductGridProps {
  products: ProductSummary[];
  label: string;
  emptyLabel: string;
  ratingLabel: string;
  addLabel: string;
  soldOutLabel: string;
  quantities: Record<string, ProductQuantity>;
  decreaseLabel: string;
  increaseLabel: string;
  variant?: ProductCardVariant;
  showRank?: boolean;
  viewLabel?: string;
  loading?: boolean;
  loadingLabel?: string;
  onOpen: (id: string) => void;
  onAdd: (id: string) => void;
  onQuantityChange: (id: string, quantity: number) => void;
}
