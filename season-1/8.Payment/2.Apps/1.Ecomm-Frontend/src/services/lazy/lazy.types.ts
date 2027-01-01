import type { ComponentType } from "react";

export type LazyImporter<P extends object> = () => Promise<{
  default: ComponentType<P>;
}>;

export interface LazyComponent<P extends object> {
  key: string;
  cached: () => ComponentType<P> | null;
  load: () => Promise<ComponentType<P>>;
}
