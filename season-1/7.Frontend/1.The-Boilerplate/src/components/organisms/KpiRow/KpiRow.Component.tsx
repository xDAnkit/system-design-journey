/**
 * Layer: organisms > KpiRow
 * Purpose: one row of stat cards for a dashboard
 * Used by: admin Dashboard, seller Dashboard, customer Dashboard
 * TODO: loading skeletons, date range picker slot
 */

import { StatsCard } from '../StatsCard/StatsCard.Component'
import type { KpiRowProps } from './KpiRow.Types'
import styles from './KpiRow.Styles.module.css'

export function KpiRow({ label, items, upLabel, downLabel, flatLabel }: KpiRowProps) {
  return (
    <section className={styles.root} aria-label={label}>
      {items.map((item) => (
        <StatsCard
          key={item.id}
          label={item.label}
          value={item.value}
          delta={item.delta}
          hint={item.hint}
          upLabel={upLabel}
          downLabel={downLabel}
          flatLabel={flatLabel}
        />
      ))}
    </section>
  )
}
