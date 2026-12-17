/**
 * Layer: pages > customer/account/Signin
 * Purpose: sign in validation and demo account list
 * Used by: Signin.Layout
 */

import { brandName, brandTagline } from "@/mocks";
import { getDemoAccounts } from "@/services/auth";
import { isEmail } from "@/utils";
import type { SigninData } from "./Signin.Types";

export function loadSignin(): SigninData {
  const demoAccounts = getDemoAccounts();
  return {
    brand: brandName,
    tagline: brandTagline,
    demoAccounts,
    demoPasswordHint:
      demoAccounts.length > 0 ? demoAccounts[0].password : "shopfront123",
  };
}

export function validateSignin(email: string, password: string): string | null {
  if (!isEmail(email.trim())) return "Enter a valid email address.";
  if (!password) return "Enter your password.";
  return null;
}
