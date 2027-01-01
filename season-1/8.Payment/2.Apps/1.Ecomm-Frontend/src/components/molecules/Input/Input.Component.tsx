/**
 * Layer: molecules > Input
 * Purpose: single line text field, label and error come from FormField
 * Used by: FormField, SearchBox, CheckoutAddress
 * TODO: prefix and suffix slot, mask for phone
 */

import type { ChangeEvent } from 'react'
import { cx } from '@/utils/ClassNames'
import type { InputProps } from './Input.Types'
import styles from './Input.Styles.module.css'

export function Input({
  id,
  name,
  type = 'text',
  value,
  placeholder,
  size = 'md',
  tone = 'default',
  disabled = false,
  readOnly = false,
  required = false,
  autoComplete,
  ariaLabel,
  ariaDescribedBy,
  onChange,
  className,
}: InputProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange?.(event.target.value)
  }

  return (
    <input
      className={cx(styles.root, styles[size], styles[tone], className)}
      id={id}
      name={name}
      type={type}
      value={value}
      placeholder={placeholder}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
      autoComplete={autoComplete}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
      aria-invalid={tone === 'error' || undefined}
      onChange={handleChange}
    />
  )
}
