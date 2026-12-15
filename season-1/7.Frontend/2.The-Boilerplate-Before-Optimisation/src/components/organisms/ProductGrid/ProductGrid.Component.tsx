/**
 * Layer: organisms > ProductGrid
 * Purpose: responsive product grid with an empty text
 * Used by: Home page, Catalog page, seller products
 * TODO: skeleton row while loading, infinite scroll hook
 */

import { Text } from '@/components/atoms'
import { ProductCard } from '../ProductCard/ProductCard.Component'
import type { ProductGridProps } from './ProductGrid.Types'
import styles from './ProductGrid.Styles.module.css'

export function ProductGrid({
  products,
  label,
  emptyLabel,
  ratingLabel,
  addLabel,
  soldOutLabel,
  onOpen,
  onAdd,
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <p className={styles.empty} role="status">
        <Text tone="muted">{emptyLabel}</Text>
      </p>
    )
  }

  return (
    <ul className={styles.root} aria-label={label}>
      {products.map((product) => (
        <li key={product.id} className={styles.item}>
          <ProductCard
            product={product}
            ratingLabel={ratingLabel}
            addLabel={addLabel}
            soldOutLabel={soldOutLabel}
            onOpen={onOpen}
            onAdd={onAdd}
          />
        </li>
      ))}
    </ul>
  )
}
