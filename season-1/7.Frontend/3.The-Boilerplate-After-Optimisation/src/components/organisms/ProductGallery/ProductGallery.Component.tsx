/**
 * Layer: organisms > ProductGallery
 * Purpose: main image with a thumbnail strip, prev next controls and hover magnifier
 * Used by: Product details page
 * TODO: keyboard arrows
 */

import { useState } from "react";
import { Image, Text } from "@/components/atoms";
import { Carousel } from "@/components/molecules";
import { cx } from "@/utils/ClassNames";
import type { MouseEvent as ReactMouseEvent } from "react";
import type {
  GalleryFocus,
  GalleryLensState,
  ProductGalleryProps,
} from "./ProductGallery.Types";
import styles from "./ProductGallery.Styles.module.css";

const ZOOM_SCALE = 3.2;
const LENS_RATIO = 0.58;

function focusClass(focus?: GalleryFocus) {
  if (focus === "detail") return styles.focusDetail;
  if (focus === "close") return styles.focusClose;
  return undefined;
}

export function ProductGallery({
  images,
  activeId,
  label,
  thumbnailsLabel,
  onSelect,
  onPrevious,
  onNext,
}: ProductGalleryProps) {
  const [lens, setLens] = useState<GalleryLensState | null>(null);
  const active = images.find((image) => image.id === activeId) ?? images[0];

  if (!active) {
    return (
      <Text tone="muted" size="sm">
        {label}
      </Text>
    );
  }

  const lensSize = lens ? Math.min(lens.width, lens.height) * LENS_RATIO : 0;
  const lensX = lens
    ? Math.min(
        Math.max(lens.x - lensSize / 2, 0),
        Math.max(lens.width - lensSize, 0),
      )
    : 0;
  const lensY = lens
    ? Math.min(
        Math.max(lens.y - lensSize / 2, 0),
        Math.max(lens.height - lensSize, 0),
      )
    : 0;

  function handleMouseMove(event: ReactMouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    setLens({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      width: rect.width,
      height: rect.height,
    });
  }

  return (
    <section className={styles.root} aria-label={label}>
      <div className={styles.stage}>
        <div
          className={styles.viewport}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setLens(null)}
        >
          <Image
            src={active.src}
            variants={active.variants}
            alt={active.alt}
            ratio="portrait"
            rounded
            loading="eager"
            className={focusClass(active.focus)}
          />
          {lens ? (
            <div
              className={styles.lensAnchor}
              aria-hidden="true"
              style={{
                width: lensSize,
                height: lensSize,
                transform: `translate3d(${lensX}px, ${lensY}px, 0)`,
              }}
            >
              <div className={styles.lens}>
                <img
                  className={cx(styles.lensImage, focusClass(active.focus))}
                  src={active.src}
                  alt=""
                  draggable={false}
                  style={{
                    width: lens.width * ZOOM_SCALE,
                    height: lens.height * ZOOM_SCALE,
                    left: lensSize / 2 - lens.x * ZOOM_SCALE,
                    top: lensSize / 2 - lens.y * ZOOM_SCALE,
                  }}
                />
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <Carousel
        label={thumbnailsLabel}
        previousLabel={label}
        nextLabel={label}
        onPrevious={onPrevious}
        onNext={onNext}
      >
        {images.map((image) => (
          <button
            key={image.id}
            type="button"
            className={cx(
              styles.thumb,
              image.id === active.id && styles.active,
            )}
            aria-pressed={image.id === active.id}
            aria-label={image.alt}
            onClick={() => onSelect(image.id)}
          >
            <Image
              src={image.src}
              variants={image.variants}
              alt={image.alt}
              ratio="square"
              rounded
              className={focusClass(image.focus)}
            />
          </button>
        ))}
      </Carousel>
    </section>
  );
}
