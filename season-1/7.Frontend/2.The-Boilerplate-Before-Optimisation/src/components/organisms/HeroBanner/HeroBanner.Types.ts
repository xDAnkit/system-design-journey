import type { HeroArtVariant, HeroSlide } from "@/types";

export interface HeroBannerProps {
  slides: HeroSlide[];
  label: string;
  previousLabel: string;
  nextLabel: string;
  dotsLabel: string;
  pauseLabel: string;
  playLabel: string;
  onNavigate: (href: string) => void;
}

export interface HeroIllustrationProps {
  variant: HeroArtVariant;
  label: string;
}

export type { HeroSlide };
