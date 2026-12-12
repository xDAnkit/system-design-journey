/**
 * Layer: organisms > OrderTracker
 * Purpose: status steps for one order with a progress bar
 * Used by: Order details page, customer Dashboard
 * TODO: timestamps per step, courier tracking link
 */

import { ProgressBar } from '@/components/atoms'
import { cx } from '@/utils/ClassNames'
import type { OrderTrackerProps } from './OrderTracker.Types'
import styles from './OrderTracker.Styles.module.css'

export function OrderTracker({ steps, label, progressLabel }: OrderTrackerProps) {
  const done = steps.filter((step) => step.done).length

  return (
    <section className={styles.root} aria-label={label}>
      <ProgressBar value={done} max={steps.length} label={progressLabel} />

      <ol className={styles.steps}>
        {steps.map((step) => (
          <li key={step.id} className={cx(styles.step, step.done && styles.done)}>
            <span className={styles.marker} aria-hidden="true" />
            <span>{step.label}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
