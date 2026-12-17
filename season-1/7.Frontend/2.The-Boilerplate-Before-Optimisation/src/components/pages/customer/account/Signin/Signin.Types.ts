import type { DemoAccount } from "@/services/auth";

export interface SigninProps {
  onNavigate: (href: string) => void;
  redirectTo?: string | null;
}

export interface SigninData {
  brand: string;
  tagline: string;
  demoAccounts: DemoAccount[];
  demoPasswordHint: string;
}
