import type { OrderRecord } from "@/services/order";

export interface OrdersProps {
  onNavigate: (href: string) => void;
}

export interface AdminOrdersData {
  orders: OrderRecord[];
}
