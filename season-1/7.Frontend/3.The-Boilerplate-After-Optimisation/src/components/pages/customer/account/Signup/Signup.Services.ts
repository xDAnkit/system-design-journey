/**
 * Layer: pages > customer/account/Signup
 * Purpose: signup validation and pending account creation
 * Used by: Signup.Layout
 */

import { startSignup } from "@/services/auth";
import { getSiteChrome } from "@/services/site";
import { isEmail } from "@/utils";
import type { SignupData } from "./Signup.Types";

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

export function loadSignup(): SignupData {
  const site = getSiteChrome();
  return { brand: site.brand, tagline: site.tagline };
}

export function validateSignup(
  name: string,
  email: string,
  password: string,
): string | null {
  if (name.trim().length < 2) return "Enter your full name.";
  if (!isEmail(email.trim())) return "Enter a valid email address.";
  if (password.length < 8) return "Use at least 8 characters for the password.";
  return null;
}

export async function beginSignup(
  name: string,
  email: string,
  password: string,
) {
  await wait(300);
  return startSignup({ name, email, password });
}
