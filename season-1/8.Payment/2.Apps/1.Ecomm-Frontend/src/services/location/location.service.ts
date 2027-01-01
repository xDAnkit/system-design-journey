import { request } from "@/services/http";
import { readStorage, writeStorage } from "@/services/storage";
import type { LocationOption } from "@/types";

/**
 * Delivery locations come from GET /api/locations.json.
 * The picked location is still saved in local storage per browser.
 */
interface LocationCache {
  defaultId: string;
  items: LocationOption[];
}

const LOCATION_KEY = "jaldi.delivery-location";

const DETECT_DELAY_MS = 900;

let cache: LocationCache = { defaultId: "", items: [] };

export async function preloadLocations(): Promise<void> {
  cache = await request<LocationCache>("/api/locations.json");
}

function findLocation(id: string | null): LocationOption | undefined {
  if (!id) return undefined;
  return cache.items.find((location) => location.id === id);
}

export function listLocations(): LocationOption[] {
  return cache.items;
}

export function getDefaultLocation(): LocationOption {
  const location = findLocation(cache.defaultId) ?? cache.items[0];
  if (!location) {
    throw new Error("Locations API data is not loaded yet");
  }
  return location;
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
