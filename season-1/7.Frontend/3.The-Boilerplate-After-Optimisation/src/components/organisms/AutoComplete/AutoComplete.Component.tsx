/**
 * Layer: organisms > AutoComplete
 * Purpose: suggestion list for a text query, the input lives in the parent
 * Used by: SearchBar, Header, CheckoutAddress, AdminProductForm
 * TODO: highlight the matched part
 */

import { Image, Text } from "@/components/atoms";
import { PriceTag } from "@/components/molecules";
import { cx } from "@/utils/ClassNames";
import type { AutoCompleteProps } from "./AutoComplete.Types";
import styles from "./AutoComplete.Styles.module.css";

export function AutoComplete({
  items,
  label,
  emptyLabel,
  title,
  actionLabel,
  activeIndex = -1,
  onAction,
  onPick,
  onHighlight,
}: AutoCompleteProps) {
  return (
    <div className={styles.root}>
      {title ? (
        <p className={styles.title}>
          <Text as="span" size="xs" tone="muted" weight="medium">
            {title}
          </Text>
        </p>
      ) : null}

      {items.length === 0 ? (
        <p className={styles.empty} role="status">
          <Text size="sm" tone="muted">
            {emptyLabel}
          </Text>
        </p>
      ) : (
        <ul className={styles.list} aria-label={label} role="listbox">
          {items.map((item, index) => (
            <li key={item.id} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={index === activeIndex}
                className={cx(
                  styles.option,
                  index === activeIndex && styles.active,
                )}
                onMouseEnter={() => onHighlight?.(index)}
                onClick={() => onPick(item)}
              >
                {item.image ? (
                  <span className={styles.thumb}>
                    <Image
                      src={item.image}
                      variants={item.imageVariants}
                      alt=""
                      ratio="square"
                      rounded
                    />
                  </span>
                ) : null}

                <span className={styles.optionText}>
                  <Text as="span" size="sm" weight="medium" truncate>
                    {item.label}
                  </Text>
                  {item.meta ? (
                    <Text as="span" size="xs" tone="muted" truncate>
                      {item.meta}
                    </Text>
                  ) : null}
                </span>

                {item.price !== undefined ? (
                  <PriceTag
                    amount={item.price}
                    compareAt={item.compareAt}
                    size="sm"
                    className={styles.price}
                  />
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      )}

      {actionLabel && onAction ? (
        <button type="button" className={styles.action} onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
