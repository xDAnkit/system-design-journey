/**
 * Layer: molecules > ColorSwatch
 * Purpose: pick one product colour, colour value is product data
 * Used by: ProductSummary, FilterSidebar, AdminProductForm
 * TODO: out of stock strike, size limits for long lists
 */

import { useId } from 'react'
import { cx } from '@/utils/ClassNames'
import type { ColorSwatchProps } from './ColorSwatch.Types'
import styles from './ColorSwatch.Styles.module.css'

export function ColorSwatch({ colors, selected, label, onChange, className }: ColorSwatchProps) {
  const name = useId()

  return (
    <div role="radiogroup" aria-label={label} className={cx(styles.root, className)}>
      {colors.map((color) => (
        <label
          key={color.value}
          className={cx(styles.swatch, selected === color.value && styles.selected)}
          style={{ background: color.hex }}
          title={color.label}
        >
          <input
            className={styles.input}
            type="radio"
            name={name}
            value={color.value}
            checked={selected === color.value}
            aria-label={color.label}
            onChange={() => onChange(color.value)}
          />
        </label>
      ))}
    </div>
  )
}
