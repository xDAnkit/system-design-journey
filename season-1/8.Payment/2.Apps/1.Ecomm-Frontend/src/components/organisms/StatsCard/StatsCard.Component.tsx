/**
 * Layer: organisms > StatsCard
 * Purpose: one metric with a change value and a hint
 * Used by: KpiRow, admin and seller dashboards
 * TODO: sparkline slot, click through to a filtered list
 */

import { Text } from '@/components/atoms'
import { cx } from '@/utils/ClassNames'
import type { StatsCardProps } from './StatsCard.Types'
import styles from './StatsCard.Styles.module.css'

export function StatsCard({ label, value, delta, hint, upLabel, downLabel, flatLabel }: StatsCardProps) {
  const direction = delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat'
  const mark = direction === 'up' ? upLabel : direction === 'down' ? downLabel : flatLabel

  return (
    <article className={styles.root}>
      <Text as="p" size="xs" tone="muted" weight="medium">
        {label}
      </Text>
      <Text as="p" size="lg" weight="bold">
        {value}
      </Text>
      <div className={styles.foot}>
        <span className={cx(styles.delta, styles[direction])}>
          {mark} {Math.abs(delta)}%
        </span>
        <Text as="span" size="xs" tone="muted">
          {hint}
        </Text>
      </div>
    </article>
  )
}
