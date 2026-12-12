/**
 * Layer: templates > Modal
 * Purpose: overlay shell that owns the backdrop, header and footer slot
 * Used by: ConfirmDialog, admin forms, ImagePreview host
 * TODO: focus trap, escape key, scroll lock
 */

import { Button, Heading } from '@/components/atoms'
import type { ModalProps } from './Modal.Types'
import styles from './Modal.Styles.module.css'

export function Modal({ open, title, closeLabel, footer, children, onClose }: ModalProps) {
  if (!open) return null

  return (
    <div className={styles.overlay}>
      <section className={styles.card} role="dialog" aria-modal="true" aria-label={title}>
        <header className={styles.head}>
          <Heading level={2} size="md">
            {title}
          </Heading>
          <Button variant="ghost" size="sm" ariaLabel={closeLabel} onClick={onClose}>
            {closeLabel}
          </Button>
        </header>

        <div className={styles.body}>{children}</div>

        {footer ? <footer className={styles.foot}>{footer}</footer> : null}
      </section>
    </div>
  )
}
