/**
 * Layer: templates > AuthLayout
 * Purpose: centered shell for sign in, sign up and password pages
 * Used by: Signin, Signup, ResetPassword, VerifyOtp pages
 * TODO: split panel with a marketing image on wide screens
 */

import { Heading, Text } from '@/components/atoms'
import type { AuthLayoutProps } from './AuthLayout.Types'
import styles from './AuthLayout.Styles.module.css'

export function AuthLayout({ brand, tagline, footer, children }: AuthLayoutProps) {
  return (
    <div className={styles.root}>
      <section className={styles.card} aria-label={brand}>
        <Heading level={1} size="md">
          {brand}
        </Heading>
        <Text size="sm" tone="muted">
          {tagline}
        </Text>

        {children}
        {footer}
      </section>
    </div>
  )
}
