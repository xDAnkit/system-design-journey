/**
 * Pure function. No side effects, no network, no DOM.
 * Picks one image URL per device tier from the API variants list.
 */
import type { ImageVariant } from "@/types";

export const MOBILE_IMAGE_MEDIA = "(max-width: 640px)";
export const TABLET_IMAGE_MEDIA = "(max-width: 1024px)";

export interface ImageSources {
  mobile?: string;
  tablet?: string;
  src: string;
}

export function pickImageSources(
  src: string,
  variants?: ImageVariant[],
): ImageSources {
  const byTier = new Map<string, string>();
  for (const variant of variants ?? []) {
    if (!byTier.has(variant.tier)) byTier.set(variant.tier, variant.url);
  }
  return {
    mobile: byTier.get("mobile"),
    tablet: byTier.get("tablet"),
    src: byTier.get("desktop") ?? byTier.get("compressed") ?? src,
  };
}
