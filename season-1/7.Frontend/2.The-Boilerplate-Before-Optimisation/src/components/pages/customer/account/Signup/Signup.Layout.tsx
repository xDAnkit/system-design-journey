/**
 * Layer: pages > customer/account/Signup
 * Purpose: create an account and continue to email verification
 * Used by: App
 */

import { useState } from "react";
import { Link, Text } from "@/components/atoms";
import { AuthForm } from "@/components/organisms";
import { AuthLayout } from "@/components/templates";
import type { SignupProps } from "./Signup.Types";
import { beginSignup, loadSignup, validateSignup } from "./Signup.Services";
import styles from "./Signup.Styles.module.css";

export function Signup({ onNavigate }: SignupProps) {
  const { brand } = loadSignup();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    const problem = validateSignup(name, email, password);
    if (problem) {
      setError(problem);
      return;
    }

    setError(undefined);
    setLoading(true);
    try {
      const started = await beginSignup(name, email, password);
      onNavigate(
        `/verify-otp?flow=signup&email=${encodeURIComponent(started.email)}`,
      );
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Unable to create the account right now.",
      );
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      brand={brand}
      tagline="Create your account"
      footer={
        <div className={styles.footer}>
          <Text size="xs" tone="muted">
            We send a demo one time code on the next step to confirm your email.
          </Text>
          <Link href="/" tone="muted">
            Back to store
          </Link>
        </div>
      }
    >
      <div className={styles.root}>
        <AuthForm
          mode="signup"
          title="Create account"
          hint="One account for orders, saved addresses and support."
          nameLabel="Full name"
          emailLabel="Email"
          passwordLabel="Password"
          submitLabel="Create account"
          switchLabel="Already have an account? Sign in"
          name={name}
          email={email}
          password={password}
          error={error}
          loading={loading}
          onChangeName={setName}
          onChangeEmail={setEmail}
          onChangePassword={setPassword}
          onSubmit={handleSubmit}
          onSwitch={() => onNavigate("/signin")}
        />
        <Text size="xs" tone="muted">
          Password needs at least 8 characters.
        </Text>
      </div>
    </AuthLayout>
  );
}
