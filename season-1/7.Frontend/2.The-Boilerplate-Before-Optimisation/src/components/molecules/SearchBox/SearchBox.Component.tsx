/**
 * Layer: molecules > SearchBox
 * Purpose: input with clear and submit, Enter and click both search
 * Used by: Header, SearchBar
 * TODO: suggestion slot, voice search. Input is a molecule, so this
 * field keeps its own input styles until an atom level input exists.
 */

import { useRef } from "react";
import { Button } from "@/components/atoms";
import { cx } from "@/utils/ClassNames";
import type { SearchBoxProps } from "./SearchBox.Types";
import styles from "./SearchBox.Styles.module.css";

export function SearchBox({
  value,
  label,
  placeholder,
  submitLabel,
  clearLabel = "Clear search",
  onChange,
  onSubmit,
  onClear,
  onFocus,
  onKeyDown,
  className,
}: SearchBoxProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  function handleClear() {
    if (onClear) onClear();
    else onChange("");
    inputRef.current?.focus();
  }

  return (
    <form
      role="search"
      aria-label={label}
      className={cx(styles.root, className)}
      onSubmit={(event) => {
        event.preventDefault();
        inputRef.current?.blur();
        onSubmit(value);
      }}
    >
      <div className={styles.field}>
        <span className={styles.icon} aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        </span>
        <input
          ref={inputRef}
          className={styles.input}
          type="search"
          value={value}
          placeholder={placeholder}
          aria-label={label}
          autoComplete="off"
          onChange={(event) => onChange(event.target.value)}
          onFocus={onFocus}
          onKeyDown={onKeyDown}
        />
        {value ? (
          <button
            type="button"
            className={styles.clear}
            aria-label={clearLabel}
            onClick={handleClear}
          >
            <span aria-hidden="true">×</span>
          </button>
        ) : null}
      </div>
      <Button type="submit" className={styles.submit}>
        {submitLabel}
      </Button>
    </form>
  );
}
