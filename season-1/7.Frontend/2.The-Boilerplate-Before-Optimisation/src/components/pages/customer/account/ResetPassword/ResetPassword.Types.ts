export interface ResetPasswordProps {
  onNavigate: (href: string) => void;
  search?: string;
}

export interface ResetPasswordData {
  brand: string;
  email: string | null;
  code: string | null;
}
