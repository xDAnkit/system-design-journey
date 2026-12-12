/**
 * Layer: molecules > QuantityStepper
 * Purpose: plus minus control clamped to min and max
 * Used by: CartLineItem, ProductSummary, AdminStockPage
 * TODO: long press to repeat, typing a value directly
 */

import { Button } from '@/components/atoms'
import { cx } from '@/utils/ClassNames'
import type { QuantityStepperProps } from './QuantityStepper.Types'
import styles from './QuantityStepper.Styles.module.css'

export function QuantityStepper({
  value,
  min = 1,
  max = 99,
  label,
  decreaseLabel,
  increaseLabel,
  onChange,
  className,
}: QuantityStepperProps) {
  function step(delta: number) {
    onChange(Math.min(Math.max(value + delta, min), max))
  }

  return (
    <div className={cx(styles.root, className)} role="group" aria-label={label}>
      <Button
        variant="secondary"
        size="sm"
        ariaLabel={decreaseLabel}
        disabled={value <= min}
        onClick={() => step(-1)}
      >
        −
      </Button>
      <output className={styles.value} aria-live="polite">
        {value}
      </output>
      <Button
        variant="secondary"
        size="sm"
        ariaLabel={increaseLabel}
        disabled={value >= max}
        onClick={() => step(1)}
      >
        +
      </Button>
    </div>
  )
}
