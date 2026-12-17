import type { OrderRecord } from "@/services/order";
import type { SiteChrome } from "@/types";

export interface OrderDetailsProps {
  onNavigate: (href: string) => void;
  params?: Record<string, string | undefined>;
  search?: string;
}

export interface OrderStep {
  id: string;
  label: string;
  done: boolean;
}

export interface OrderDetailsData extends SiteChrome {
  order: OrderRecord | null;
}
