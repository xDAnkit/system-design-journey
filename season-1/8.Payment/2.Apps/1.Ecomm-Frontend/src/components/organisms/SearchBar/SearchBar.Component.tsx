/**
 * Layer: organisms > SearchBar
 * Purpose: search input with a suggestion list under it
 * Used by: Catalog page, Header on small screens
 * TODO: debounce the query in the parent, keyboard list navigation
 */

import { SearchBox } from "@/components/molecules";
import { AutoComplete } from "../AutoComplete/AutoComplete.Component";
import type { SearchBarProps } from "./SearchBar.Types";
import styles from "./SearchBar.Styles.module.css";

export function SearchBar({
  value,
  label,
  placeholder,
  submitLabel,
  suggestionsLabel,
  emptyLabel,
  suggestions,
  onChange,
  onSubmit,
}: SearchBarProps) {
  const typing = value.trim().length > 0;

  return (
    <div className={styles.root}>
      <SearchBox
        value={value}
        label={label}
        placeholder={placeholder}
        submitLabel={submitLabel}
        onChange={onChange}
        onSubmit={onSubmit}
      />

      {typing ? (
        <div className={styles.panel}>
          <AutoComplete
            items={suggestions}
            label={suggestionsLabel}
            emptyLabel={emptyLabel}
            onPick={(item) => onChange(item.label)}
          />
        </div>
      ) : null}
    </div>
  );
}
