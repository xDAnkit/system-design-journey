/**
 * Layer: pages > customer/account/Profile
 * Purpose: profile validation, address book actions and shell copy
 * Used by: Profile.Layout
 */

import { listAddresses, removeAddress, saveAddress } from "@/services/address";
import { getSiteChrome } from "@/services/site";
import type { AddressSummary } from "@/types";
import type { AddressFormValues } from "@/components/organisms";
import type { ProfileData } from "./Profile.Types";

export function loadProfileChrome(): ProfileData {
  const site = getSiteChrome();
  return {
    brand: site.brand,
    tagline: site.tagline,
    legal: site.legal,
    columns: site.columns,
  };
}

export function loadAddresses(userId: string): AddressSummary[] {
  return listAddresses(userId);
}

export function validateProfile(name: string, phone: string): string | null {
  if (name.trim().length < 2) return "Enter your full name.";
  const digits = phone.replace(/\D/g, "");
  if (phone.trim().length > 0 && digits.length < 10) {
    return "Enter a valid phone number or leave it blank.";
  }
  return null;
}

export function validateAddress(values: AddressFormValues): string | null {
  if (values.label.trim().length < 2)
    return "Add a short label like Home or Office.";
  if (values.line1.trim().length < 5) return "Enter the full street address.";
  if (values.city.trim().length < 2) return "Enter the city.";
  if (values.state.trim().length < 2) return "Enter the state.";
  if (!/^\d{6}$/.test(values.pincode.trim())) return "Enter a 6 digit pincode.";
  const digits = values.phone.replace(/\D/g, "");
  if (digits.length < 10) return "Enter a valid phone number.";
  return null;
}

export function createAddress(
  userId: string,
  values: AddressFormValues,
): AddressSummary {
  return saveAddress(userId, {
    label: values.label.trim(),
    line1: values.line1.trim(),
    city: values.city.trim(),
    state: values.state.trim(),
    pincode: values.pincode.trim(),
    phone: values.phone.trim(),
  });
}

export function deleteAddress(
  userId: string,
  addressId: string,
): AddressSummary[] {
  return removeAddress(userId, addressId);
}
