export type ImageTier = "mobile" | "tablet" | "desktop" | "compressed";

export interface ImageVariant {
  url: string;
  width: number;
  tier: ImageTier;
}

export interface ImageAsset {
  src: string;
  width: number;
  height: number;
  variants: ImageVariant[];
}
