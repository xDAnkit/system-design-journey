import type { KeyboardEvent } from "react";

export interface SearchBoxProps {
  value: string;
  label: string;
  placeholder: string;
  submitLabel: string;
  clearLabel?: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  onClear?: () => void;
  onFocus?: () => void;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
  className?: string;
}
