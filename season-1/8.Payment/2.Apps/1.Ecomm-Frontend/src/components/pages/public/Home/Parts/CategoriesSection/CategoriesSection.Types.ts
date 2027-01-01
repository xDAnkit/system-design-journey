import type { HomeCategoryCard } from "../../Home.Types";

export interface CategoriesSectionProps {
  load: () => Promise<HomeCategoryCard[]>;
  onNavigate: (href: string) => void;
}
