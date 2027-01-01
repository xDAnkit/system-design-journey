import { preloadHome } from "@/services/home";
import { preloadLocations } from "@/services/location";
import { preloadProducts } from "@/services/product";
import { preloadSuggestions } from "@/services/search";
import { preloadSite } from "@/services/site";

/**
 * Loads every GET API JSON file once before the app renders.
 * Pages then read from the loaded snapshots through domain services.
 */
export async function preloadApi(): Promise<void> {
  await Promise.all([
    preloadProducts(),
    preloadHome(),
    preloadSite(),
    preloadLocations(),
    preloadSuggestions(),
  ]);
}
