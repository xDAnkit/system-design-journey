import { request } from "@/services/http";
import type { HomeApiResponse } from "./home.types";

/**
 * GET API read for the home page: /api/home.json.
 */
let cache: HomeApiResponse | null = null;

export async function preloadHome(): Promise<void> {
  cache = await request<HomeApiResponse>("/api/home.json");
}

export function getHomeContent(): HomeApiResponse {
  if (!cache) throw new Error("Home API data is not loaded yet");
  return cache;
}
