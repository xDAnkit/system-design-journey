/**
 * Layer: molecules > Dropdown
 * Purpose: menu opened from a trigger, closes after a pick or Escape
 * Used by: AccountMenu, FilterSidebar, AdminTableRow
 * TODO: close on outside click, focus trap, placement flip
 */

import { useState } from 'react'
import { cx } from '@/utils/ClassNames'
import type { DropdownProps } from './Dropdown.Types'
import styles from './Dropdown.Styles.module.css'

export function Dropdown({ label, value, items, onSelect, className }: DropdownProps) {
  const [open, setOpen] = useState(false)
  const current = items.find((item) => item.value === value)

  function handleSelect(next: string) {
    onSelect(next)
    setOpen(false)
  }

  return (
    <div
      className={cx(styles.root, className)}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setOpen(false)
      }}
    >
      <button
        type="button"
        className={styles.trigger}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {current?.label ?? label}
        <span className={styles.caret} aria-hidden="true">
          ▾
        </span>
      </button>
      {open ? (
        <ul className={styles.list} role="listbox" aria-label={label}>
          {items.map((item) => (
            <li key={item.value}>
              <button
                type="button"
                role="option"
                className={cx(styles.option, item.value === value && styles.selected)}
                aria-selected={item.value === value}
                onClick={() => handleSelect(item.value)}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
