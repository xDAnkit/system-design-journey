/**
 * Layer: pages > customer/account/ResetPassword
 * Purpose: request a reset code and set a new password
 * Used by: ResetPassword.Layout
 */

import { resetPassword, startPasswordReset } from "@/services/auth";
import { getSiteChrome } from "@/services/site";
import type { ResetPasswordData } from "./ResetPassword.Types";

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

export function loadResetPassword(search?: string): ResetPasswordData {
  const params = new URLSearchParams(search ?? "");
  const email = params.get("email");
  const code = params.get("code");

  return {
    brand: getSiteChrome().brand,
    email: email && email.includes("@") ? email : null,
    code: code && code.trim().length > 0 ? code.trim() : null,
  };
}

export function validateResetEmail(email: string): string | null {
  if (!email.includes("@")) return "Enter a valid email address.";
  return null;
}

export function validateNewPassword(
  password: string,
  confirm: string,
): string | null {
  if (password.length < 8)
    return "Use at least 8 characters for the new password.";
  if (password !== confirm) return "Passwords do not match.";
  return null;
}

export async function requestResetCode(email: string): Promise<string> {
  await wait(300);
  const started = startPasswordReset(email);
  return started.email;
}

export async function changePassword(
  email: string,
  code: string,
  password: string,
): Promise<void> {
  await wait(300);
  resetPassword(email, code, password);
}
