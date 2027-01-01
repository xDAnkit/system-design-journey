/**
 * Layer: pages > customer/account/ResetPassword
 * Purpose: forgot password email step and set new password step
 * Used by: App
 */

import { useState } from "react";
import { Button, Heading, Link, Text } from "@/components/atoms";
import { Alert, FormField, Input } from "@/components/molecules";
import { AuthLayout } from "@/components/templates";
import type { ResetPasswordProps } from "./ResetPassword.Types";
import {
  changePassword,
  loadResetPassword,
  requestResetCode,
  validateNewPassword,
  validateResetEmail,
} from "./ResetPassword.Services";
import styles from "./ResetPassword.Styles.module.css";

export function ResetPassword({ onNavigate, search }: ResetPasswordProps) {
  const { brand, email, code } = loadResetPassword(search);
  const settingPassword = Boolean(email && code);
  const [requestEmail, setRequestEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleRequest() {
    const problem = validateResetEmail(requestEmail);
    if (problem) {
      setError(problem);
      return;
    }

    setError(undefined);
    setLoading(true);
    try {
      const sentTo = await requestResetCode(requestEmail);
      onNavigate(`/verify-otp?flow=reset&email=${encodeURIComponent(sentTo)}`);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Unable to send the reset code.",
      );
      setLoading(false);
    }
  }

  async function handleSetPassword() {
    if (!email || !code) return;
    const problem = validateNewPassword(password, confirm);
    if (problem) {
      setError(problem);
      return;
    }

    setError(undefined);
    setLoading(true);
    try {
      await changePassword(email, code, password);
      setDone(true);
      setLoading(false);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Unable to update the password.",
      );
      setLoading(false);
    }
  }

  if (done) {
    return (
      <AuthLayout brand={brand} tagline="Password updated">
        <div className={styles.root}>
          <Heading level={1} size="lg">
            All set
          </Heading>
          <Alert tone="success" title="Your password was updated">
            Sign in with the new password to continue shopping.
          </Alert>
          <Button fullWidth onClick={() => onNavigate("/signin")}>
            Go to sign in
          </Button>
        </div>
      </AuthLayout>
    );
  }

  if (settingPassword && email && code) {
    return (
      <AuthLayout
        brand={brand}
        tagline="Choose a new password"
        footer={
          <Link href="/signin" tone="muted">
            Back to sign in
          </Link>
        }
      >
        <form
          className={styles.root}
          aria-label="Set a new password"
          onSubmit={(event) => {
            event.preventDefault();
            handleSetPassword();
          }}
        >
          <Heading level={1} size="lg">
            New password
          </Heading>
          <Text size="sm" tone="muted">
            Setting a new password for {email}.
          </Text>

          {error ? <Alert tone="danger" title={error} /> : null}

          <FormField id="reset-password" label="New password" required>
            <Input
              id="reset-password"
              type="password"
              value={password}
              autoComplete="new-password"
              required
              onChange={setPassword}
            />
          </FormField>

          <FormField id="reset-confirm" label="Confirm password" required>
            <Input
              id="reset-confirm"
              type="password"
              value={confirm}
              autoComplete="new-password"
              required
              onChange={setConfirm}
            />
          </FormField>

          <Button type="submit" fullWidth loading={loading}>
            Update password
          </Button>
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      brand={brand}
      tagline="Reset your password"
      footer={
        <div className={styles.footer}>
          <Link href="/signin" tone="muted">
            Back to sign in
          </Link>
        </div>
      }
    >
      <form
        className={styles.root}
        aria-label="Forgot password"
        onSubmit={(event) => {
          event.preventDefault();
          handleRequest();
        }}
      >
        <Heading level={1} size="lg">
          Forgot password
        </Heading>
        <Text size="sm" tone="muted">
          Enter your account email and we will send a one time reset code.
        </Text>

        {error ? <Alert tone="danger" title={error} /> : null}

        <FormField id="forgot-email" label="Email" required>
          <Input
            id="forgot-email"
            type="email"
            value={requestEmail}
            placeholder="you@example.com"
            autoComplete="email"
            required
            onChange={setRequestEmail}
          />
        </FormField>

        <Button type="submit" fullWidth loading={loading}>
          Send reset code
        </Button>
      </form>
    </AuthLayout>
  );
}
