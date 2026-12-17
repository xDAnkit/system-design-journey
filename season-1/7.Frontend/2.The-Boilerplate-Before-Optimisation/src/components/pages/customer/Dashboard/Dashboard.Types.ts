import type { StatItem } from "@/mocks";
import type { OrderRecord } from "@/services/order";
import type { SiteChrome } from "@/types";

export interface DashboardProps {
  onNavigate: (href: string) => void;
}

export interface DashboardData extends SiteChrome {
  stats: StatItem[];
  recentOrders: OrderRecord[];
  totalOrders: number;
}
