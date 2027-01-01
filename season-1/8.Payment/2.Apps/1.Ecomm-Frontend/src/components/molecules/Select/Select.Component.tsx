/**
 * Layer: molecules > Select
 * Purpose: one value out of a long list, visible label comes from FormField
 * Used by: FormField, FilterSidebar, AdminOrdersPage
 * TODO: searchable list for long options
 */

import type { ChangeEvent } from 'react'
import { cx } from '@/utils/ClassNames'
import type { SelectProps } from './Select.Types'
import styles from './Select.Styles.module.css'

export function Select({
  id,
  name,
  label,
  value,
  options,
  placeholder,
  disabled = false,
  onChange,
  className,
}: SelectProps) {
  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    onChange(event.target.value)
  }

  return (
    <select
      className={cx(styles.root, className)}
      id={id}
      name={name}
      value={value}
      disabled={disabled}
      aria-label={label}
      onChange={handleChange}
    >
      {placeholder ? (
        <option value="" disabled>
          {placeholder}
        </option>
      ) : null}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}
