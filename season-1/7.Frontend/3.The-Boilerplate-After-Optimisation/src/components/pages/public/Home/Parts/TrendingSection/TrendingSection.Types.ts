import type { ProductQuantity } from "@/components/organisms";
import type { ProductCategory } from "@/types";
import type { HomeTrendingSection } from "../../Home.Types";

export interface TrendingSectionProps {
  categoryId: ProductCategory;
  load: (categoryId: ProductCategory) => Promise<HomeTrendingSection>;
  quantities: Record<string, ProductQuantity>;
  onOpen: (id: string) => void;
  onAdd: (id: string) => void;
  onQuantityChange: (id: string, nextQuantity: number) => void;
  onNavigate: (href: string) => void;
}
