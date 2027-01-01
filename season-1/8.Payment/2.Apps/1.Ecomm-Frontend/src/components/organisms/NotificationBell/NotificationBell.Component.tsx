/**
 * Layer: organisms > NotificationBell
 * Purpose: bell button with unread count and a short list
 * Used by: Header actions, AdminLayout
 * TODO: mark all as read, live count from notifications service
 */

import { Badge, Text } from '@/components/atoms'
import type { NotificationBellProps } from './NotificationBell.Types'
import styles from './NotificationBell.Styles.module.css'

export function NotificationBell({ label, count, open, items, emptyLabel, onToggle }: NotificationBellProps) {
  return (
    <div className={styles.root}>
      <button
        type="button"
        className={styles.bell}
        aria-label={label}
        aria-expanded={open}
        onClick={onToggle}
      >
        <span className={styles.mark} aria-hidden="true" />
        <Badge tone={count > 0 ? 'danger' : 'neutral'}>{count}</Badge>
      </button>

      {open ? (
        <div className={styles.panel}>
          {items.length === 0 ? (
            <Text size="sm" tone="muted">
              {emptyLabel}
            </Text>
          ) : (
            <ul className={styles.list}>
              {items.map((item) => (
                <li key={item.id} className={styles.item}>
                  <Text as="span" size="sm">
                    {item.text}
                  </Text>
                  <Text as="span" size="xs" tone="muted">
                    {item.time}
                  </Text>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  )
}
