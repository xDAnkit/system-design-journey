import type { ImageAsset } from "./image.types";

export type HeroArtVariant = "electronics" | "fashion" | "home" | "beauty";

export interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  badge: string;
  art: HeroArtVariant;
  artLabel: string;
  image?: ImageAsset;
}
