/**
 * Layer: pages > customer/account/VerifyOtp
 * Purpose: OTP lookup, resend and verification for signup and reset flows
 * Used by: VerifyOtp.Layout
 */

import {
  getOtpCode,
  resendSignupOtp,
  startPasswordReset,
  verifyResetCode,
  verifySignup,
} from "@/services/auth";
import { getSiteChrome } from "@/services/site";
import type { OtpFlow } from "@/services/auth";
import type { VerifyOtpData } from "./VerifyOtp.Types";

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

export function loadVerifyOtp(search?: string): VerifyOtpData {
  const params = new URLSearchParams(search ?? "");
  const flowParam = params.get("flow");
  const flow: OtpFlow | null =
    flowParam === "signup" || flowParam === "reset" ? flowParam : null;
  const email = params.get("email");

  return {
    brand: getSiteChrome().brand,
    flow,
    email: email && email.includes("@") ? email : null,
  };
}

export function currentDemoCode(flow: OtpFlow, email: string): string | null {
  return getOtpCode(flow, email);
}

export function resendDemoCode(flow: OtpFlow, email: string): string {
  if (flow === "signup") return resendSignupOtp(email).code;
  return startPasswordReset(email).code;
}

export async function submitOtp(
  flow: OtpFlow,
  email: string,
  code: string,
): Promise<string> {
  await wait(300);

  if (flow === "signup") {
    verifySignup(email, code);
    return "/dashboard";
  }

  verifyResetCode(email, code);
  return `/reset-password?email=${encodeURIComponent(email)}&code=${encodeURIComponent(code.trim())}`;
}
