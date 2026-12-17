import type { OrderRecord } from "@/services/order";
import type { SiteChrome } from "@/types";

export interface OrderListProps {
  onNavigate: (href: string) => void;
}

export interface OrderListData extends SiteChrome {
  orders: OrderRecord[];
}
