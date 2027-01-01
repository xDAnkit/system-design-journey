import type { LocationOption } from "@/types";

export interface LocationPickerProps {
  open: boolean;
  selectedId: string;
  locations: LocationOption[];
  onSelect: (location: LocationOption) => void;
  onDetect: () => Promise<LocationOption>;
  onClose: () => void;
}
