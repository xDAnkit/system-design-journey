import { addresses } from "@/mocks";
import { readStorage, writeStorage } from "@/services/storage";
import { createId } from "@/utils";
import type { AddressSummary } from "@/types";
import type { NewAddressInput } from "./address.types";

/**
 * Mock address book backed by local storage, one list per user.
 */
const SEED_USER_IDS = new Set(["u1", "u2", "u3", "u4", "u5"]);

function keyFor(userId: string) {
  return `shopfront.addresses.${userId || "guest"}`;
}

function readAddresses(userId: string): AddressSummary[] | null {
  const raw = readStorage(keyFor(userId));
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as AddressSummary[];
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function listAddresses(userId: string): AddressSummary[] {
  const stored = readAddresses(userId);
  if (stored) return stored;
  // Guest is the default checkout owner, so it gets the demo address book too.
  if (SEED_USER_IDS.has(userId) || userId === "guest")
    return addresses.map((address) => ({ ...address }));
  return [];
}

export function saveAddress(
  userId: string,
  input: NewAddressInput,
): AddressSummary {
  const current = listAddresses(userId);
  const address: AddressSummary = { ...input, id: createId("a") };
  writeStorage(keyFor(userId), JSON.stringify([...current, address]));
  return address;
}

export function removeAddress(
  userId: string,
  addressId: string,
): AddressSummary[] {
  const next = listAddresses(userId).filter(
    (address) => address.id !== addressId,
  );
  writeStorage(keyFor(userId), JSON.stringify(next));
  return next;
}
