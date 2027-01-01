import type { ProductQuantity } from "@/components/organisms";
import type { ProductSummary } from "@/types";

export interface NewArrivalsSectionProps {
  load: () => Promise<ProductSummary[]>;
  quantities: Record<string, ProductQuantity>;
  onOpen: (id: string) => void;
  onAdd: (id: string) => void;
  onQuantityChange: (id: string, nextQuantity: number) => void;
  onNavigate: (href: string) => void;
}
