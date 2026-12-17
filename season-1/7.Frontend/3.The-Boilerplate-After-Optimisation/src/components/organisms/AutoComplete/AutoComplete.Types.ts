import type { ImageVariant } from "@/types";

export interface AutoCompleteItem {
  id: string;
  label: string;
  meta?: string;
  image?: string;
  imageVariants?: ImageVariant[];
  price?: number;
  compareAt?: number;
  href?: string;
}

export interface AutoCompleteProps {
  items: AutoCompleteItem[];
  label: string;
  emptyLabel: string;
  title?: string;
  actionLabel?: string;
  activeIndex?: number;
  onAction?: () => void;
  onPick: (item: AutoCompleteItem) => void;
  onHighlight?: (index: number) => void;
}
