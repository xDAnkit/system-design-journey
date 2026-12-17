/**
 * Layer: templates > Drawer
 * Purpose: side sheet for filters, cart or small forms
 * Used by: Catalog filters on mobile, cart drawer, account menu
 * TODO: focus trap, escape key, slide animation
 */

import { Button, Heading } from '@/components/atoms'
import { cx } from '@/utils/ClassNames'
import type { DrawerProps } from './Drawer.Types'
import styles from './Drawer.Styles.module.css'

export function Drawer({ open, title, closeLabel, side = 'right', children, onClose }: DrawerProps) {
  if (!open) return null

  return (
    <div className={styles.overlay}>
      <section
        className={cx(styles.panel, styles[side])}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <header className={styles.head}>
          <Heading level={2} size="sm">
            {title}
          </Heading>
          <Button variant="ghost" size="sm" ariaLabel={closeLabel} onClick={onClose}>
            {closeLabel}
          </Button>
        </header>

        <div className={styles.body}>{children}</div>
      </section>
    </div>
  )
}
