/**
 * Layer: molecules > TabBar
 * Purpose: switch a local view, the active tab is controlled by the parent
 * Used by: AdminOrdersPage, SellerDashboard, SettingsPage
 * TODO: panels with aria-controls, arrow key navigation
 */

import { cx } from '@/utils/ClassNames'
import type { TabBarProps } from './TabBar.Types'
import styles from './TabBar.Styles.module.css'

export function TabBar({ items, value, label, onChange, className }: TabBarProps) {
  return (
    <div role="tablist" aria-label={label} className={cx(styles.root, className)}>
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          role="tab"
          className={cx(styles.tab, value === item.value && styles.active)}
          aria-selected={value === item.value}
          disabled={item.disabled}
          onClick={() => onChange(item.value)}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
