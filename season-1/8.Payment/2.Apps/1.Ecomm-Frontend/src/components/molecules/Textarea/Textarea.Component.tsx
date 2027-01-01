/**
 * Layer: molecules > Textarea
 * Purpose: multi line text field, resizes vertically only
 * Used by: FormField, ReviewForm, AdminProductForm
 * TODO: auto grow, character counter
 */

import type { ChangeEvent } from 'react'
import { cx } from '@/utils/ClassNames'
import type { TextareaProps } from './Textarea.Types'
import styles from './Textarea.Styles.module.css'

export function Textarea({
  id,
  name,
  value,
  placeholder,
  rows = 4,
  maxLength,
  disabled = false,
  required = false,
  ariaLabel,
  ariaDescribedBy,
  onChange,
  className,
}: TextareaProps) {
  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    onChange?.(event.target.value)
  }

  return (
    <textarea
      className={cx(styles.root, className)}
      id={id}
      name={name}
      value={value}
      placeholder={placeholder}
      rows={rows}
      maxLength={maxLength}
      disabled={disabled}
      required={required}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
      onChange={handleChange}
    />
  )
}
