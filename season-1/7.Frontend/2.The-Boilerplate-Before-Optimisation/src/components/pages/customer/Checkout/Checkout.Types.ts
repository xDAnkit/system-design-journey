import type { SiteChrome } from "@/types";

export interface CheckoutProps {
  onNavigate: (href: string) => void;
}

export interface CheckoutSummary {
  itemsTotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
}

export interface CheckoutData extends SiteChrome {}
