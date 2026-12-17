import type { OrderRecord } from "@/services/order";
import type { ProductSummary } from "@/types";

export interface DashboardProps {
  onNavigate: (href: string) => void;
}

export interface SellerStat {
  id: string;
  label: string;
  value: string;
  delta: number;
  hint: string;
}

export interface SellerOrderRow {
  order: OrderRecord;
  ownUnits: number;
  ownTotal: number;
}

export interface SellerDashboardData {
  stats: SellerStat[];
  products: ProductSummary[];
  orders: SellerOrderRow[];
}
