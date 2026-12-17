import { defaultLocationId, locations } from "@/mocks";
import { readStorage, writeStorage } from "@/services/storage";
import type { LocationOption } from "@/types";

/**
 * Mock delivery location store backed by local storage.
 * Real builds swap this for the live service area API.
 */
const LOCATION_KEY = "jaldi.delivery-location";

const DETECT_DELAY_MS = 900;

function findLocation(id: string | null): LocationOption | undefined {
  if (!id) return undefined;
  return locations.find((location) => location.id === id);
}

export function listLocations(): LocationOption[] {
  return locations;
}

export function getDefaultLocation(): LocationOption {
  return findLocation(defaultLocationId) ?? locations[0];
}

export function getSavedLocation(): LocationOption {
  const storedId = readStorage(LOCATION_KEY);
  return findLocation(storedId) ?? getDefaultLocation();
}

export function saveLocation(locationId: string): void {
  const match = findLocation(locationId);
  if (!match) return;
  writeStorage(LOCATION_KEY, match.id);
}

export function detectCurrentLocation(): Promise<LocationOption> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(getDefaultLocation());
    }, DETECT_DELAY_MS);
  });
}
