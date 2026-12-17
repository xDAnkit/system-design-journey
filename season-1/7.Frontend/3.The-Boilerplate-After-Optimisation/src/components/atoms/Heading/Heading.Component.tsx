/**
 * Layer: atoms > Heading
 * Purpose: section heading, level and size decided separately for a11y
 * Used by: HeroBanner, ProductSummary, page layouts
 * TODO: eyebrow text above the heading
 */

import { cx } from '@/utils/ClassNames'
import type { HeadingProps } from './Heading.Types'
import styles from './Heading.Styles.module.css'

export function Heading({ level = 2, size = 'md', children, className }: HeadingProps) {
  const Tag = ('h' + level) as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

  return <Tag className={cx(styles.root, styles[size], className)}>{children}</Tag>
}
