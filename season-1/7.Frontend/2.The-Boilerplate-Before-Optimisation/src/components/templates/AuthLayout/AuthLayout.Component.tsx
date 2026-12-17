/**
 * Layer: templates > AuthLayout
 * Purpose: centered shell for sign in, sign up and password pages
 * Used by: Signin, Signup, ResetPassword, VerifyOtp pages
 * TODO: split panel with a marketing image on wide screens
 */

import { Heading, Text } from "@/components/atoms";
import type { AuthLayoutProps } from "./AuthLayout.Types";
import styles from "./AuthLayout.Styles.module.css";

export function AuthLayout({
  brand,
  tagline,
  footer,
  children,
}: AuthLayoutProps) {
  return (
    <div className={styles.root}>
      <section className={styles.card} aria-label={brand}>
        <Heading level={1} size="md" className={styles.brand}>
          <span className={styles.logo} aria-hidden="true">
            <span className={styles.logoWord}>
              <span className={styles.logoJal}>Jal</span>
              <span className={styles.logoDi}>di</span>
            </span>
            <span className={styles.logoSub}>THE LATE</span>
          </span>
        </Heading>
        <Text size="sm" tone="muted">
          {tagline}
        </Text>

        {children}
        {footer}
      </section>
    </div>
  );
}
