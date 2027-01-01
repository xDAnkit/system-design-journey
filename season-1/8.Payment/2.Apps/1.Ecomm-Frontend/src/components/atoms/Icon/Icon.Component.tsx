/**
 * Layer: atoms > Icon
 * Purpose: one svg from the sprite, size from the type scale
 * Used by: Button, Header, OrderTracker
 * TODO: inline sprite file, name union for type safety
 */

import { cx } from '@/utils/ClassNames'
import type { IconProps } from './Icon.Types'
import styles from './Icon.Styles.module.css'

export function Icon({ name, size = 'md', label, className }: IconProps) {
  return (
    <svg
      className={cx(styles.root, styles[size], className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <use href={'#' + name} />
    </svg>
  )
}
