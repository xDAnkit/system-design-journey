import type { AddressSummary } from "@/types";

export type Address = AddressSummary;

export type NewAddressInput = Omit<AddressSummary, "id">;
