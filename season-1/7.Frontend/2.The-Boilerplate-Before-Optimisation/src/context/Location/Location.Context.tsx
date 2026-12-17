/**
 * Layer: context > Location
 * Purpose: app wide delivery location picked from the header modal
 * Used by: App, Header, LocationPicker
 */

import { createContext, useContext, useState, type ReactNode } from "react";
import {
  detectCurrentLocation,
  getDefaultLocation,
  getSavedLocation,
  listLocations,
  saveLocation,
} from "@/services/location";
import type { LocationOption } from "@/types";
import type { LocationContextValue } from "./Location.Types";

const LocationContext = createContext<LocationContextValue | null>(null);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<LocationOption>(() =>
    getSavedLocation(),
  );

  function selectLocation(locationId: string) {
    const match = listLocations().find((item) => item.id === locationId);
    if (!match) return;
    setLocation(match);
    saveLocation(match.id);
  }

  async function detectLocation() {
    const next = await detectCurrentLocation();
    const match = next ?? getDefaultLocation();
    setLocation(match);
    saveLocation(match.id);
    return match;
  }

  const value: LocationContextValue = {
    location,
    locations: listLocations(),
    selectLocation,
    detectLocation,
  };

  return <LocationContext value={value}>{children}</LocationContext>;
}

// A context module exports a provider and its hook on purpose.
// oxlint-disable-next-line react/only-export-components
export function useDeliveryLocation(): LocationContextValue {
  const value = useContext(LocationContext);
  if (!value)
    throw new Error("useDeliveryLocation must be used inside LocationProvider");
  return value;
}
