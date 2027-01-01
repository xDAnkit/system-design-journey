/**
 * Layer: organisms > Dialog
 * Purpose: modal card with a title, body slot and close action
 * Used by: ConfirmDialog template, admin bulk actions
 * TODO: focus trap, restore focus on close, escape key from the template
 */

import { Button, Heading, Text } from '@/components/atoms'
import type { DialogProps } from './Dialog.Types'
import styles from './Dialog.Styles.module.css'

export function Dialog({ open, title, description, closeLabel, children, onClose }: DialogProps) {
  if (!open) return null

  return (
    <div className={styles.overlay}>
      <div className={styles.card} role="dialog" aria-modal="true" aria-label={title}>
        <header className={styles.head}>
          <Heading level={2} size="md">
            {title}
          </Heading>
          <Button variant="ghost" size="sm" ariaLabel={closeLabel} onClick={onClose}>
            {closeLabel}
          </Button>
        </header>

        {description ? (
          <Text size="sm" tone="muted">
            {description}
          </Text>
        ) : null}

        {children ? <div className={styles.body}>{children}</div> : null}
      </div>
    </div>
  )
}
