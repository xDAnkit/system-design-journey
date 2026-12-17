import type { ImageVariant } from "@/types";

export type ImageRatio = "square" | "wide" | "portrait";

export interface ImageProps {
  src: string;
  alt: string;
  variants?: ImageVariant[];
  ratio?: ImageRatio;
  rounded?: boolean;
  loading?: "lazy" | "eager";
  className?: string;
}
