import type { SellerOrderRow } from "../../Dashboard.Types";

export interface SellerOrdersSectionProps {
  sellerName: string;
  orders: SellerOrderRow[];
}
