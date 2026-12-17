/**
 * Layer: atoms > Image
 * Purpose: product image with a fixed ratio, so layout does not jump on load
 * Used by: ProductCard, ProductGallery, BannerSlider
 * TODO: blur placeholder
 */

import type { SyntheticEvent } from "react";
import { cx } from "@/utils/ClassNames";
import {
  MOBILE_IMAGE_MEDIA,
  TABLET_IMAGE_MEDIA,
  pickImageSources,
} from "@/utils/Image";
import type { ImageProps } from "./Image.Types";
import styles from "./Image.Styles.module.css";

const FALLBACK_SRC = "/compressed-images/compressed/default.webp";

export function Image({
  src,
  alt,
  variants,
  ratio = "square",
  rounded = false,
  loading = "lazy",
  className,
}: ImageProps) {
  const sources = pickImageSources(src, variants);

  function handleError(event: SyntheticEvent<HTMLImageElement>) {
    const element = event.currentTarget;
    if (element.dataset.fallback === "true") return;
    element.dataset.fallback = "true";
    element.parentElement
      ?.querySelectorAll("source")
      .forEach((source) => source.remove());
    element.src = FALLBACK_SRC;
  }

  return (
    <picture className={styles.picture}>
      {sources.mobile ? (
        <source media={MOBILE_IMAGE_MEDIA} srcSet={sources.mobile} />
      ) : null}
      {sources.tablet ? (
        <source media={TABLET_IMAGE_MEDIA} srcSet={sources.tablet} />
      ) : null}
      <img
        className={cx(
          styles.root,
          styles[ratio],
          rounded && styles.rounded,
          className,
        )}
        src={sources.src}
        alt={alt}
        loading={loading}
        decoding="async"
        onError={handleError}
      />
    </picture>
  );
}
