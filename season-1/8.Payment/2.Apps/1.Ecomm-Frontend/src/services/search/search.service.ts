import { request } from "@/services/http";
import type { Suggestion } from "./search.types";

/**
 * GET API read for search type ahead: /api/search-suggestions.json.
 */
let cache: Suggestion[] = [];

export async function preloadSuggestions(): Promise<void> {
  const data = await request<{ items: Suggestion[] }>(
    "/api/search-suggestions.json",
  );
  cache = data.items;
}

export function listSuggestions(): Suggestion[] {
  return cache;
}
