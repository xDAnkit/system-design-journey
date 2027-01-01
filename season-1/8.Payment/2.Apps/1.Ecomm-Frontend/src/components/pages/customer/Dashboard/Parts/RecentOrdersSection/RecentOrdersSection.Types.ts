import type { OrderRecord } from "@/services/order";

export interface RecentOrdersSectionProps {
  recentOrders: OrderRecord[];
  totalOrders: number;
  onNavigate: (href: string) => void;
}
