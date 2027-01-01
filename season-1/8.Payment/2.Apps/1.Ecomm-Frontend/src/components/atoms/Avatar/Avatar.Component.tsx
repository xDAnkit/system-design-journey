/**
 * Layer: atoms > Avatar
 * Purpose: user or brand image, falls back to initials when src is missing
 * Used by: Header, ReviewCard, AdminUsersPage
 * TODO: status dot, broken image handler
 */

import { cx } from '@/utils/ClassNames'
import type { AvatarProps } from './Avatar.Types'
import styles from './Avatar.Styles.module.css'

function initialsOf(name?: string): string {
  if (!name) return ''

  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

export function Avatar({ src, alt, name, size = 'md', className }: AvatarProps) {
  const classes = cx(styles.root, styles[size], className)

  if (src) {
    return <img className={classes} src={src} alt={alt ?? name ?? ''} />
  }

  const label = alt ?? name

  return (
    <span
      className={classes}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {initialsOf(name)}
    </span>
  )
}
