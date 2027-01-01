import type { ImageVariant } from "@/types";

export type GalleryFocus = "full" | "detail" | "close";

export interface GalleryImage {
  id: string;
  src: string;
  variants?: ImageVariant[];
  alt: string;
  focus?: GalleryFocus;
}

export interface GalleryLensState {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ProductGalleryProps {
  images: GalleryImage[];
  activeId: string;
  label: string;
  thumbnailsLabel: string;
  onSelect: (id: string) => void;
  onPrevious: () => void;
  onNext: () => void;
}
