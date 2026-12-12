/**
 * Layer: molecules > FilePicker
 * Purpose: choose files from the device, shows the chosen file name
 * Used by: AdminProductForm, ReviewForm, SupportTicketForm
 * TODO: drag and drop zone, size check, preview
 */

import type { ChangeEvent } from 'react'
import { cx } from '@/utils/ClassNames'
import type { FilePickerProps } from './FilePicker.Types'
import styles from './FilePicker.Styles.module.css'

export function FilePicker({
  label,
  accept,
  multiple = false,
  fileName,
  disabled = false,
  onChange,
  className,
}: FilePickerProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files && event.target.files.length > 0) {
      onChange(event.target.files)
    }
  }

  return (
    <label className={cx(styles.root, disabled && styles.disabled, className)}>
      <span className={styles.label}>{label}</span>
      <input
        className={styles.input}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={handleChange}
      />
      {fileName ? <span className={styles.fileName}>{fileName}</span> : null}
    </label>
  )
}
