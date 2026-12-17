import type { ReactNode } from "react";
import type { UserSummary } from "@/types";
import type { AutoCompleteItem } from "../AutoComplete/AutoComplete.Types";

export interface HeaderProps {
  brand: string;
  cartCount: number;
  cartLabel: string;
  accountLabel: string;
  accountUser?: UserSummary | null;
  signOutLabel?: string;
  searchValue: string;
  searchLabel: string;
  searchPlaceholder: string;
  searchSubmitLabel: string;
  searchClearLabel?: string;
  searchSuggestions?: AutoCompleteItem[];
  searchSuggestionsLabel?: string;
  searchEmptyLabel?: string;
  onSearch: (value: string) => void;
  onSearchSubmit?: (value: string) => void;
  onSearchClear?: () => void;
  onOpenCart: () => void;
  onOpenAccount: () => void;
  onSignOut?: () => void;
  children?: ReactNode;
}
