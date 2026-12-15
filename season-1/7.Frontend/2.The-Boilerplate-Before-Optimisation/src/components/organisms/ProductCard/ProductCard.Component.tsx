/**
 * Layer: organisms > ProductCard
 * Purpose: one product in a grid, image, price, rating and add action
 * Used by: ProductGrid, Home page, Catalog page
 * TODO: quick view button, wishlist heart, hover second image
 */

import { Badge, Button, Image, Text } from '@/components/atoms'
import { PriceTag, Rating } from '@/components/molecules'
import { cx } from '@/utils/ClassNames'
import type { ProductCardProps } from './ProductCard.Types'
import styles from './ProductCard.Styles.module.css'

const tagTone = {
  new: 'brand',
  bestseller: 'success',
  limited: 'warning',
} as const

export function ProductCard({
  product,
  ratingLabel,
  addLabel,
  soldOutLabel,
  onOpen,
  onAdd,
}: ProductCardProps) {
  return (
    <article className={cx(styles.root, !product.inStock && styles.soldOut)}>
      <button
        type="button"
        className={styles.media}
        aria-label={product.name}
        onClick={() => onOpen(product.id)}
      >
        <Image src={product.image} alt={product.name} ratio="square" rounded />
      </button>

      <div className={styles.body}>
        <div className={styles.heading}>
          <Text as="p" size="xs" tone="muted">
            {product.brand}
          </Text>
          <Text as="p" size="md" weight="medium" truncate>
            {product.name}
          </Text>
        </div>

        {product.tag ? <Badge tone={tagTone[product.tag]}>{product.tag}</Badge> : null}

        <Rating value={product.rating} count={product.reviewCount} label={ratingLabel} />
        <PriceTag amount={product.price} compareAt={product.compareAt} size="md" />

        <Button
          size="sm"
          variant="primary"
          disabled={!product.inStock}
          fullWidth
          onClick={() => onAdd(product.id)}
        >
          {product.inStock ? addLabel : soldOutLabel}
        </Button>
      </div>
    </article>
  )
}
