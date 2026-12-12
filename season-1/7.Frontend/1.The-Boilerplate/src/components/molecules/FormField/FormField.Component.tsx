/**
 * Layer: molecules > FormField
 * Purpose: label, control, hint and error in one block
 * Used by: AuthForm, CheckoutAddress, AdminProductForm
 * TODO: pass ariaDescribedBy (id-hint or id-error) from the caller
 */

import { cx } from '@/utils/ClassNames'
import type { FormFieldProps } from './FormField.Types'
import styles from './FormField.Styles.module.css'

export function FormField({
  id,
  label,
  hint,
  error,
  required = false,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cx(styles.root, className)}>
      <label className={styles.label} htmlFor={id}>
        {label}
        {required ? (
          <span className={styles.required} aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {children}
      {error ? (
        <p className={styles.error} id={id + '-error'} role="alert">
          {error}
        </p>
      ) : null}
      {!error && hint ? (
        <p className={styles.hint} id={id + '-hint'}>
          {hint}
        </p>
      ) : null}
    </div>
  )
}
