import { request } from "@/services/http";
import type { SiteChrome } from "@/types";
import type { SiteChromeResponse } from "./site.types";

/**
 * GET API read for the storefront shell: /api/site.json.
 */
let cache: SiteChrome | null = null;

export async function preloadSite(): Promise<void> {
  cache = await request<SiteChromeResponse>("/api/site.json");
}

export function getSiteChrome(): SiteChrome {
  if (!cache) throw new Error("Site API data is not loaded yet");
  return cache;
}
