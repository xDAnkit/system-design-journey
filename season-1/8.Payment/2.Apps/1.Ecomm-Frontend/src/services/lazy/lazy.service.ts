import type { ComponentType } from "react";
import type { LazyComponent, LazyImporter } from "./lazy.types";

/**
 * Layer: services > lazy
 * Purpose: one shared in-memory cache for dynamically imported components
 * Used by: dashboard Layouts through LazyVisible
 */

const cache = new Map<string, unknown>();
const pending = new Map<string, Promise<unknown>>();

export function createLazyComponent<P extends object>(
  key: string,
  importer: LazyImporter<P>,
): LazyComponent<P> {
  return {
    key,
    cached() {
      const hit = cache.get(key);
      return hit ? (hit as ComponentType<P>) : null;
    },
    load() {
      const hit = cache.get(key);
      if (hit) return Promise.resolve(hit as ComponentType<P>);

      const inflight = pending.get(key);
      if (inflight) return inflight as Promise<ComponentType<P>>;

      const request = importer()
        .then((module) => {
          cache.set(key, module.default);
          return module.default;
        })
        .finally(() => {
          pending.delete(key);
        });

      pending.set(key, request);
      return request;
    },
  };
}
