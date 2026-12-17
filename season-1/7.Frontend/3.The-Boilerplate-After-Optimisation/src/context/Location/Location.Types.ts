import type { LocationOption } from "@/types";

export interface LocationContextValue {
  location: LocationOption;
  locations: LocationOption[];
  selectLocation: (locationId: string) => void;
  detectLocation: () => Promise<LocationOption>;
}
