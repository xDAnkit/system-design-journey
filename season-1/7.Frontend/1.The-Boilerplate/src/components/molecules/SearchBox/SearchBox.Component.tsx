/**
 * Layer: molecules > SearchBox
 * Purpose: input plus submit action, Enter and click both search
 * Used by: Header, SearchPage, AdminUsersPage
 * TODO: suggestion slot, clear button. Input is a molecule, so this
 * field keeps its own input styles until an atom level input exists.
 */

import { Button } from '@/components/atoms'
import { cx } from '@/utils/ClassNames'
import type { SearchBoxProps } from './SearchBox.Types'
import styles from './SearchBox.Styles.module.css'

export function SearchBox({
  value,
  label,
  placeholder,
  submitLabel,
  onChange,
  onSubmit,
  className,
}: SearchBoxProps) {
  return (
    <form
      role="search"
      aria-label={label}
      className={cx(styles.root, className)}
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit(value)
      }}
    >
      <div className={styles.field}>
        <input
          className={styles.input}
          type="search"
          value={value}
          placeholder={placeholder}
          aria-label={label}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
      <Button type="submit">{submitLabel}</Button>
    </form>
  )
}
