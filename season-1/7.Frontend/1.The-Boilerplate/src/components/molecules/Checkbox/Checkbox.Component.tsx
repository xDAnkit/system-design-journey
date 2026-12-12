/**
 * Layer: molecules > Checkbox
 * Purpose: boolean choice with the whole label as the hit area
 * Used by: FilterSidebar, AuthForm, CheckoutAddress
 * TODO: indeterminate state for parent select all
 */

import type { ChangeEvent } from 'react'
import { cx } from '@/utils/ClassNames'
import type { CheckboxProps } from './Checkbox.Types'
import styles from './Checkbox.Styles.module.css'

export function Checkbox({ id, label, checked, disabled = false, onChange, className }: CheckboxProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.checked)
  }

  return (
    <label className={cx(styles.root, disabled && styles.disabled, className)} htmlFor={id}>
      <input
        className={styles.input}
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={handleChange}
      />
      <span className={styles.label}>{label}</span>
    </label>
  )
}
