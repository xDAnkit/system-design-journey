/**
 * Layer: molecules > Pagination
 * Purpose: previous and next page, numbered pages and page size select
 * Used by: ProductGrid, OrderList, AdminOrdersPage
 * TODO: jump to page input for very large page counts
 */

import { Button } from "@/components/atoms";
import { cx } from "@/utils/ClassNames";
import type { ChangeEvent } from "react";
import type { PaginationProps } from "./Pagination.Types";
import styles from "./Pagination.Styles.module.css";

type PageToken = number | "start" | "end";

function buildPageTokens(page: number, totalPages: number): PageToken[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const tokens: PageToken[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);

  if (start > 2) tokens.push("start");
  for (let value = start; value <= end; value += 1) tokens.push(value);
  if (end < totalPages - 1) tokens.push("end");
  tokens.push(totalPages);

  return tokens;
}

export function Pagination({
  page,
  totalPages,
  label,
  previousLabel,
  nextLabel,
  onChange,
  className,
  pageSize,
  pageSizeOptions,
  pageSizeLabel = "Per page",
  onPageSizeChange,
}: PaginationProps) {
  const tokens = buildPageTokens(page, totalPages);
  const showSizeSelect =
    pageSize !== undefined &&
    pageSizeOptions !== undefined &&
    pageSizeOptions.length > 0 &&
    onPageSizeChange !== undefined;

  function handleSizeChange(event: ChangeEvent<HTMLSelectElement>) {
    onPageSizeChange?.(Number(event.target.value));
  }

  return (
    <nav aria-label={label} className={cx(styles.root, className)}>
      <div className={styles.pages}>
        <Button
          variant="secondary"
          size="sm"
          ariaLabel={previousLabel}
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          ‹
        </Button>

        {tokens.map((token, index) =>
          typeof token === "number" ? (
            <button
              key={token}
              type="button"
              className={cx(styles.page, token === page && styles.current)}
              aria-label={`Page ${token}`}
              aria-current={token === page ? "page" : undefined}
              onClick={() => {
                if (token !== page) onChange(token);
              }}
            >
              {token}
            </button>
          ) : (
            <span
              key={`${token}-${index}`}
              className={styles.ellipsis}
              aria-hidden="true"
            >
              …
            </span>
          ),
        )}

        <Button
          variant="secondary"
          size="sm"
          ariaLabel={nextLabel}
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
        >
          ›
        </Button>
      </div>

      <div className={styles.meta}>
        <span className={styles.status} aria-live="polite">
          Page {page} of {totalPages}
        </span>

        {showSizeSelect ? (
          <label className={styles.size}>
            <span className={styles.sizeLabel}>{pageSizeLabel}</span>
            <select
              className={styles.select}
              value={pageSize}
              aria-label={pageSizeLabel}
              onChange={handleSizeChange}
            >
              {pageSizeOptions.map((option) => (
                <option key={option} value={option}>
                  {option} per page
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>
    </nav>
  );
}
