/**
 * Layer: molecules > Rating
 * Purpose: star score out of five, half values show as a partial fill
 * Used by: ProductCard, ProductSummary, ReviewCard
 * TODO: interactive mode for writing a review
 */

import { cx } from '@/utils/ClassNames'
import type { RatingProps } from './Rating.Types'
import styles from './Rating.Styles.module.css'

const STARS = '★★★★★'
const MAX = 5

export function Rating({ value, count, label, className }: RatingProps) {
  const clamped = Math.min(Math.max(value, 0), MAX)
  const percent = Math.round((clamped / MAX) * 100)

  return (
    <span className={cx(styles.root, className)} role="img" aria-label={label + ': ' + clamped + '/' + MAX}>
      <span className={styles.stars} aria-hidden="true">
        <span className={styles.base}>{STARS}</span>
        <span className={styles.fill} style={{ width: `${percent}%` }}>
          {STARS}
        </span>
      </span>
      {count !== undefined ? <span className={styles.count}>{'(' + count + ')'}</span> : null}
    </span>
  )
}
