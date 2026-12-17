/**
 * Layer: molecules > DatePicker
 * Purpose: one calendar date from the native picker, value stays ISO
 * Used by: CheckoutAddress, AdminReportsPage, CouponForm
 * TODO: date range mode, min and max guard text
 */

import type { ChangeEvent } from 'react'
import { cx } from '@/utils/ClassNames'
import type { DatePickerProps } from './DatePicker.Types'
import styles from './DatePicker.Styles.module.css'

export function DatePicker({
  id,
  name,
  label,
  value,
  min,
  max,
  disabled = false,
  onChange,
  className,
}: DatePickerProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value)
  }

  return (
    <input
      className={cx(styles.root, className)}
      id={id}
      name={name}
      type="date"
      value={value}
      min={min}
      max={max}
      disabled={disabled}
      aria-label={label}
      onChange={handleChange}
    />
  )
}
