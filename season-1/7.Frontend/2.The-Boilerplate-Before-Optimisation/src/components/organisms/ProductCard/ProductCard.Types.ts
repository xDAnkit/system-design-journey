import type { ProductCardVariant, ProductSummary } from "@/types";

export interface ProductCardProps {
  product: ProductSummary;
  ratingLabel: string;
  addLabel: string;
  soldOutLabel: string;
  viewLabel?: string;
  variant?: ProductCardVariant;
  rank?: number;
  quantity: number;
  maxQuantity: number;
  decreaseLabel: string;
  increaseLabel: string;
  onOpen: (id: string) => void;
  onAdd: (id: string) => void;
  onQuantityChange: (id: string, quantity: number) => void;
}
