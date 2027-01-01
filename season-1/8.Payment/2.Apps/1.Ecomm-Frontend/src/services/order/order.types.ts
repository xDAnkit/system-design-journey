import type { AddressSummary, OrderLine, OrderSummary } from "@/types";

export interface SupportTicket {
  id: string;
  topic: string;
  message: string;
  createdAt: string;
  status: "open" | "resolved";
}

export interface OrderRecord extends OrderSummary {
  customerId: string;
  lines: OrderLine[];
  address: AddressSummary | null;
  paymentMethod: string;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  supportTickets: SupportTicket[];
}

export interface OrderPage {
  items: OrderRecord[];
  totalCount: number;
}

export interface PlaceOrderInput {
  customerId: string;
  customerName: string;
  lines: OrderLine[];
  address: AddressSummary;
  paymentMethod: string;
}
