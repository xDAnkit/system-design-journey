/**
 * Layer: atoms > Text
 * Purpose: one type scale for body copy, so sizes never come from a component
 * Used by: every layer
 * TODO: line clamp, i18n direction
 */

import { cx } from '@/utils/ClassNames'
import type { TextProps } from './Text.Types'
import styles from './Text.Styles.module.css'

export function Text({
  as: Tag = 'p',
  size = 'md',
  tone = 'default',
  weight,
  truncate = false,
  children,
  className,
}: TextProps) {
  return (
    <Tag
      className={cx(
        styles.root,
        styles[size],
        styles[tone],
        weight && styles[weight],
        truncate && styles.truncate,
        className,
      )}
    >
      {children}
    </Tag>
  )
}
