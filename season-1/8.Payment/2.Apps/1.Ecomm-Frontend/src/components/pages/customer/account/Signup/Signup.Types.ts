export interface SignupProps {
  onNavigate: (href: string) => void;
  redirectTo?: string | null;
}

export interface SignupData {
  brand: string;
  tagline: string;
}
