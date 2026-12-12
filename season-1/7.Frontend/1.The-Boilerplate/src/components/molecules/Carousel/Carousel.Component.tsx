/**
 * Layer: molecules > Carousel
 * Purpose: horizontally paged content, scroll position owned by the parent
 * Used by: ProductGallery, BannerSlider, ReviewCarousel
 * TODO: snap dots, swipe hint, disable buttons at the ends
 */

import { Button } from '@/components/atoms'
import { cx } from '@/utils/ClassNames'
import type { CarouselProps } from './Carousel.Types'
import styles from './Carousel.Styles.module.css'

export function Carousel({
  label,
  previousLabel,
  nextLabel,
  children,
  onPrevious,
  onNext,
  className,
}: CarouselProps) {
  return (
    <section className={cx(styles.root, className)} aria-label={label}>
      <div className={styles.track}>{children}</div>
      <div className={styles.controls}>
        <Button variant="secondary" size="sm" ariaLabel={previousLabel} onClick={onPrevious}>
          ‹
        </Button>
        <Button variant="secondary" size="sm" ariaLabel={nextLabel} onClick={onNext}>
          ›
        </Button>
      </div>
    </section>
  )
}
