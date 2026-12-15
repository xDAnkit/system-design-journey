/**
 * Layer: molecules > PriceTag
 * Purpose: current price, optional compare price and discount percent
 * Used by: ProductCard, ProductSummary, CartLineItem
 * TODO: per market currency from a config, tax suffix
 */

import { Badge } from '@/components/atoms'
import { cx } from '@/utils/ClassNames'
import { formatCurrency } from '@/utils/Format'
import type { PriceTagProps } from './PriceTag.Types'
import styles from './PriceTag.Styles.module.css'

export function PriceTag({
  amount,
  currency = 'INR',
  locale = 'en-IN',
  compareAt,
  size = 'md',
  className,
}: PriceTagProps) {
  const comparePrice = compareAt !== undefined && compareAt > amount ? compareAt : undefined
  const percent = comparePrice ? Math.round(((comparePrice - amount) / comparePrice) * 100) : 0

  return (
    <span className={cx(styles.root, styles[size], className)}>
      <span className={styles.amount}>{formatCurrency(amount, currency, locale)}</span>
      {comparePrice ? (
        <s className={styles.compare}>{formatCurrency(comparePrice, currency, locale)}</s>
      ) : null}
      {comparePrice ? <Badge tone="success">{'-' + percent + '%'}</Badge> : null}
    </span>
  )
}
