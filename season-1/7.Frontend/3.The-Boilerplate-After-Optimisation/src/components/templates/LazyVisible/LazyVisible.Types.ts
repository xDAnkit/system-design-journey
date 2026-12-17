import type { ComponentType } from "react";

export type LazyVisibleVariant = "kpi" | "section" | "cards";

export interface LazyVisibleProps<P extends object> {
  cached: () => ComponentType<P> | null;
  load: () => Promise<ComponentType<P>>;
  componentProps: P;
  loadingLabel: string;
  variant?: LazyVisibleVariant;
  className?: string;
}
