import type { AddressSummary } from "@/types";

export type AddressField =
  | "label"
  | "line1"
  | "city"
  | "state"
  | "pincode"
  | "phone";

export interface AddressFormValues {
  label: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
}

export interface AddressFormProps {
  values: AddressFormValues;
  error?: string;
  title: string;
  submitLabel: string;
  cancelLabel?: string;
  onChange: (field: AddressField, value: string) => void;
  onSubmit: () => void;
  onCancel?: () => void;
}

export type AddressRecord = AddressSummary;
