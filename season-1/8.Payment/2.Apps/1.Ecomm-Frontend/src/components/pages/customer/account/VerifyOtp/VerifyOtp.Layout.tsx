/**
 * Layer: pages > customer/account/VerifyOtp
 * Purpose: enter and resend the one time code for signup or reset
 * Used by: App
 */

import { useState } from "react";
import { Button, Heading, Link, Text } from "@/components/atoms";
import { Alert, FormField, Input } from "@/components/molecules";
import { AuthLayout } from "@/components/templates";
import { useAuth } from "@/context";
import type { OtpFlow } from "@/services/auth";
import type { VerifyOtpProps } from "./VerifyOtp.Types";
import {
  currentDemoCode,
  loadVerifyOtp,
  resendDemoCode,
  submitOtp,
} from "./VerifyOtp.Services";
import styles from "./VerifyOtp.Styles.module.css";

export function VerifyOtp({ onNavigate, search }: VerifyOtpProps) {
  const { refreshSession } = useAuth();
  const { brand, flow, email } = loadVerifyOtp(search);
  const valid = Boolean(flow && email);
  const [code, setCode] = useState("");
  const [demoCode, setDemoCode] = useState<string | null>(() =>
    flow && email ? currentDemoCode(flow, email) : null,
  );
  const [error, setError] = useState<string | undefined>(undefined);
  const [notice, setNotice] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!flow || !email) return;
    if (code.trim().length !== 6) {
      setError("Enter the 6 digit code.");
      return;
    }

    setError(undefined);
    setNotice(undefined);
    setLoading(true);
    try {
      const next = await submitOtp(flow as OtpFlow, email, code);
      if (flow === "signup") refreshSession();
      onNavigate(next);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Unable to verify the code.",
      );
      setLoading(false);
    }
  }

  function handleResend() {
    if (!flow || !email) return;
    try {
      const next = resendDemoCode(flow, email);
      setDemoCode(next);
      setError(undefined);
      setNotice("A new demo code is ready below.");
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Unable to resend the code.",
      );
    }
  }

  const tagline =
    flow === "reset" ? "Verify your reset code" : "Confirm the email address";

  return (
    <AuthLayout
      brand={brand}
      tagline={tagline}
      footer={
        <div className={styles.footer}>
          <Link href="/signin" tone="muted">
            Back to sign in
          </Link>
        </div>
      }
    >
      <div className={styles.root}>
        {!valid ? (
          <>
            <Alert tone="warning" title="Verification link is incomplete">
              Start signup or password reset again to get a fresh code.
            </Alert>
            <div className={styles.actions}>
              <Button onClick={() => onNavigate("/signup")}>Sign up</Button>
              <Button
                variant="secondary"
                onClick={() => onNavigate("/forgot-password")}
              >
                Reset password
              </Button>
            </div>
          </>
        ) : (
          <form
            className={styles.form}
            aria-label="Verify one time code"
            onSubmit={(event) => {
              event.preventDefault();
              handleSubmit();
            }}
          >
            <Heading level={1} size="lg">
              Enter the code
            </Heading>
            <Text size="sm" tone="muted">
              We sent a 6 digit code to {email}.
            </Text>

            {error ? <Alert tone="danger" title={error} /> : null}
            {notice && !error ? <Alert tone="success" title={notice} /> : null}

            {demoCode ? (
              <Alert tone="info" title="Demo code">
                Use {demoCode}. In a real store this arrives by email.
              </Alert>
            ) : null}

            <FormField id="otp-code" label="One time code" required>
              <Input
                id="otp-code"
                type="text"
                value={code}
                placeholder="123456"
                autoComplete="one-time-code"
                required
                onChange={(value) =>
                  setCode(value.replace(/\D/g, "").slice(0, 6))
                }
              />
            </FormField>

            <Button type="submit" fullWidth loading={loading}>
              Verify code
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleResend}
            >
              Resend code
            </Button>
          </form>
        )}
      </div>
    </AuthLayout>
  );
}
