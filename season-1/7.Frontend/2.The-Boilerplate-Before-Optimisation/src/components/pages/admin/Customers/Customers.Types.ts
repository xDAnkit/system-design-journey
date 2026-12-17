import type { UserRole, UserSummary } from "@/types";

export interface CustomersProps {
  onNavigate: (href: string) => void;
}

export interface CustomerRow extends UserSummary {
  orderCount: number;
  totalSpent: number;
  lastOrder?: string;
}

export interface AdminCustomersData {
  customers: CustomerRow[];
}

export type CustomerRole = UserRole;
