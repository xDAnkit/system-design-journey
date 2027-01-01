/**
 * Layer: molecules > Accordion
 * Purpose: collapsible sections, one open panel controlled by the parent
 * Used by: ProductFaq, FilterSidebar, AdminHelpPage
 * TODO: multiple open panels, animation
 */

import { cx } from '@/utils/ClassNames'
import type { AccordionProps } from './Accordion.Types'
import styles from './Accordion.Styles.module.css'

export function Accordion({ items, label, openId, onToggle, className }: AccordionProps) {
  return (
    <div role="group" aria-label={label} className={cx(styles.root, className)}>
      {items.map((item) => {
        const open = item.id === openId
        const triggerId = item.id + '-trigger'
        const panelId = item.id + '-panel'

        return (
          <div key={item.id} className={styles.item}>
            <h3 className={styles.heading}>
              <button
                type="button"
                id={triggerId}
                className={styles.trigger}
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => onToggle(item.id)}
              >
                <span>{item.title}</span>
                <span className={styles.icon} aria-hidden="true">
                  {open ? '−' : '+'}
                </span>
              </button>
            </h3>
            {open ? (
              <div className={styles.panel} id={panelId} role="region" aria-labelledby={triggerId}>
                {item.content}
              </div>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
