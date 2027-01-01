/**
 * Layer: molecules > RadioGroup
 * Purpose: one value out of a short visible list
 * Used by: CheckoutPayment, FilterSidebar, AdminReportsPage
 * TODO: horizontal layout, option hint text
 */

import { cx } from '@/utils/ClassNames'
import type { RadioGroupProps } from './RadioGroup.Types'
import styles from './RadioGroup.Styles.module.css'

export function RadioGroup({
  name,
  legend,
  value,
  options,
  disabled = false,
  onChange,
  className,
}: RadioGroupProps) {
  return (
    <fieldset className={cx(styles.root, className)} disabled={disabled}>
      <legend className={styles.legend}>{legend}</legend>
      {options.map((option) => (
        <label key={option.value} className={cx(styles.option, option.disabled && styles.disabled)}>
          <input
            className={styles.input}
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            disabled={option.disabled}
            onChange={() => onChange(option.value)}
          />
          <span className={styles.label}>{option.label}</span>
        </label>
      ))}
    </fieldset>
  )
}
