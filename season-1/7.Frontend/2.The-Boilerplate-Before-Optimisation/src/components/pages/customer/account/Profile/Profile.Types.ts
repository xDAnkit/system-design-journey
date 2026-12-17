import type { SiteChrome } from "@/types";

export interface ProfileProps {
  onNavigate: (href: string) => void;
}

export interface ProfileData extends SiteChrome {}
