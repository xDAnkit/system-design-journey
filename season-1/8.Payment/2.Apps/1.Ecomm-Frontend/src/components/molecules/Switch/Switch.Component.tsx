/**
 * Layer: molecules > Switch
 * Purpose: on off setting with an instant effect, no save button
 * Used by: SettingsPage, NotificationSettings, AdminFeatureFlags
 * TODO: loading state while the setting saves
 */

import type { ChangeEvent } from 'react'
import { cx } from '@/utils/ClassNames'
import type { SwitchProps } from './Switch.Types'
import styles from './Switch.Styles.module.css'

export function Switch({ id, label, checked, disabled = false, onChange, className }: SwitchProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.checked)
  }

  return (
    <label className={cx(styles.root, disabled && styles.disabled, className)} htmlFor={id}>
      <input
        className={styles.input}
        id={id}
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={handleChange}
      />
      <span className={styles.track} aria-hidden="true">
        <span className={styles.thumb} />
      </span>
      <span className={styles.label}>{label}</span>
    </label>
  )
}
