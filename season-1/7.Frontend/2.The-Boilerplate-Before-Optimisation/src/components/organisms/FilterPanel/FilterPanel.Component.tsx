/**
 * Layer: organisms > FilterPanel
 * Purpose: category, price and stock filters for a product list
 * Used by: Catalog page
 * TODO: brand filter, rating filter, applied filter chips
 */

import { Button, Divider, Heading, Text } from '@/components/atoms'
import { Checkbox, RadioGroup, Switch } from '@/components/molecules'
import type { FilterPanelProps } from './FilterPanel.Types'
import styles from './FilterPanel.Styles.module.css'

export function FilterPanel({
  label,
  categoriesLabel,
  categories,
  selectedCategories,
  onToggleCategory,
  priceLabel,
  priceOptions,
  selectedPrice,
  onSelectPrice,
  stockLabel,
  inStockOnly,
  onToggleStock,
  clearLabel,
  onClear,
}: FilterPanelProps) {
  return (
    <aside className={styles.root} aria-label={label}>
      <div className={styles.head}>
        <Heading level={2} size="sm">
          {label}
        </Heading>
        <Button variant="ghost" size="sm" onClick={onClear}>
          {clearLabel}
        </Button>
      </div>

      <section className={styles.group}>
        <Text as="p" size="sm" weight="bold">
          {categoriesLabel}
        </Text>
        {categories.map((category) => (
          <Checkbox
            key={category.value}
            id={'filter-' + category.value}
            label={category.count ? `${category.label} (${category.count})` : category.label}
            checked={selectedCategories.includes(category.value)}
            onChange={() => onToggleCategory(category.value)}
          />
        ))}
      </section>

      <Divider />

      <section className={styles.group}>
        <RadioGroup
          name="price-band"
          legend={priceLabel}
          value={selectedPrice}
          options={priceOptions}
          onChange={onSelectPrice}
        />
      </section>

      <Divider />

      <Switch id="filter-stock" label={stockLabel} checked={inStockOnly} onChange={onToggleStock} />
    </aside>
  )
}
