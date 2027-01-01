import type { UserRole, UserSummary } from "@/types";

export interface Session {
  id: string;
}

export interface AuthAccount extends UserSummary {
  password: string;
}

export interface DemoAccount {
  label: string;
  email: string;
  password: string;
  role: UserRole;
}

export type OtpFlow = "signup" | "reset";

export interface OtpChallenge {
  email: string;
  code: string;
  flow: OtpFlow;
  verified: boolean;
}

export interface PendingSignup {
  name: string;
  email: string;
  password: string;
  code: string;
}

export interface SignupInput {
  name: string;
  email: string;
  password: string;
}
