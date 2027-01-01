export type UserRole = "customer" | "admin" | "seller";

export interface UserSummary {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
}

export interface AddressSummary {
  id: string;
  label: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
}
