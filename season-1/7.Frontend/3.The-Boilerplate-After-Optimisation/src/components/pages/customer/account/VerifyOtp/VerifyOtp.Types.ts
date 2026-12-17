export interface VerifyOtpProps {
  onNavigate: (href: string) => void;
  search?: string;
}

export interface VerifyOtpData {
  brand: string;
  flow: "signup" | "reset" | null;
  email: string | null;
}
