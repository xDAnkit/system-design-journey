import type { SiteChrome } from "@/types";

export interface CartProps {
  onNavigate: (href: string) => void;
}

export interface CartTotals {
  itemsTotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
}

export interface CartData extends SiteChrome {}
