/**
 * Layer: pages > customer/account/Signin
 * Purpose: sign in form with demo account shortcuts
 * Used by: App
 */

import { useEffect, useState } from "react";
import { Button, Link, Text } from "@/components/atoms";
import { AuthForm } from "@/components/organisms";
import { AuthLayout } from "@/components/templates";
import { useAuth } from "@/context";
import { roleHomePath } from "@/utils";
import type { DemoAccount } from "@/services/auth";
import type { SigninProps } from "./Signin.Types";
import { loadSignin, validateSignin } from "./Signin.Services";
import styles from "./Signin.Styles.module.css";

export function Signin({ onNavigate, redirectTo }: SigninProps) {
  const { user, signIn } = useAuth();
  const { brand, demoAccounts, demoPasswordHint } = loadSignin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    onNavigate(redirectTo || roleHomePath(user.role));
  }, [onNavigate, redirectTo, user]);

  function fillDemo(account: DemoAccount) {
    setEmail(account.email);
    setPassword(account.password);
    setError(undefined);
  }

  async function handleSubmit() {
    const problem = validateSignin(email, password);
    if (problem) {
      setError(problem);
      return;
    }

    setError(undefined);
    setLoading(true);
    try {
      await signIn(email.trim(), password);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Unable to sign in right now.",
      );
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      brand={brand}
      tagline="Sign in to continue shopping"
      footer={
        <div className={styles.footer}>
          <Text size="xs" tone="muted">
            Demo password for every account: {demoPasswordHint}
          </Text>
          <Link href="/" tone="muted">
            Back to store
          </Link>
        </div>
      }
    >
      <div className={styles.root}>
        <AuthForm
          mode="signin"
          title="Sign in"
          hint="Use a demo account below or your own email and password."
          nameLabel="Full name"
          emailLabel="Email"
          passwordLabel="Password"
          submitLabel="Sign in"
          switchLabel="New to Jaldi-The Late? Create an account"
          name=""
          email={email}
          password={password}
          error={error}
          loading={loading}
          onChangeName={() => undefined}
          onChangeEmail={setEmail}
          onChangePassword={setPassword}
          onSubmit={handleSubmit}
          onSwitch={() => onNavigate("/signup")}
        />

        <div className={styles.demo}>
          <Text as="p" size="sm" weight="medium">
            Demo accounts
          </Text>
          <Text as="p" size="xs" tone="muted">
            One click fills the email and password for that role.
          </Text>
          <div className={styles.demoRow}>
            {demoAccounts.map((account) => (
              <Button
                key={account.email}
                variant="secondary"
                size="sm"
                onClick={() => fillDemo(account)}
              >
                {account.label}
              </Button>
            ))}
          </div>
        </div>

        <div className={styles.links}>
          <button
            type="button"
            className={styles.linkButton}
            onClick={() => onNavigate("/forgot-password")}
          >
            Forgot password?
          </button>
        </div>
      </div>
    </AuthLayout>
  );
}
