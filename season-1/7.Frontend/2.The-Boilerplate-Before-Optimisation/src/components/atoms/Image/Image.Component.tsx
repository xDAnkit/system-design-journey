/**
 * Layer: atoms > Image
 * Purpose: product image with a fixed ratio, so layout does not jump on load
 * Used by: ProductCard, ProductGallery, BannerSlider
 * TODO: srcset, blur placeholder, fallback art
 */

import { cx } from "@/utils/ClassNames";
import type { ImageProps } from "./Image.Types";
import styles from "./Image.Styles.module.css";

export function Image({
  src,
  alt,
  ratio = "square",
  rounded = false,
  loading = "lazy",
  className,
}: ImageProps) {
  return (
    <img
      className={cx(
        styles.root,
        styles[ratio],
        rounded && styles.rounded,
        className,
      )}
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
    />
  );
}
