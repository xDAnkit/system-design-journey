/**
 * Layer: organisms > ProductGallery
 * Purpose: main image with a thumbnail strip and prev next controls
 * Used by: Product details page
 * TODO: zoom on hover through ImagePreview, keyboard arrows
 */

import { Image, Text } from '@/components/atoms'
import { Carousel } from '@/components/molecules'
import { cx } from '@/utils/ClassNames'
import type { ProductGalleryProps } from './ProductGallery.Types'
import styles from './ProductGallery.Styles.module.css'

export function ProductGallery({
  images,
  activeId,
  label,
  thumbnailsLabel,
  onSelect,
  onPrevious,
  onNext,
}: ProductGalleryProps) {
  const active = images.find((image) => image.id === activeId) ?? images[0]

  if (!active) {
    return (
      <Text tone="muted" size="sm">
        {label}
      </Text>
    )
  }

  return (
    <section className={styles.root} aria-label={label}>
      <Image src={active.src} alt={active.alt} ratio="portrait" rounded />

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
            className={cx(styles.thumb, image.id === active.id && styles.active)}
            aria-pressed={image.id === active.id}
            aria-label={image.alt}
            onClick={() => onSelect(image.id)}
          >
            <Image src={image.src} alt={image.alt} ratio="square" rounded />
          </button>
        ))}
      </Carousel>
    </section>
  )
}
