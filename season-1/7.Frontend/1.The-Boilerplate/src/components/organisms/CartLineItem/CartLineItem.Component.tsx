/**
 * Layer: organisms > CartLineItem
 * Purpose: one cart row with quantity control and remove action
 * Used by: Cart page
 * TODO: save for later, stock warning under the row
 */

import { Button, Image, Text } from '@/components/atoms'
import { PriceTag, QuantityStepper } from '@/components/molecules'
import type { CartLineItemProps } from './CartLineItem.Types'
import styles from './CartLineItem.Styles.module.css'

export function CartLineItem({
  line,
  quantityLabel,
  decreaseLabel,
  increaseLabel,
  removeLabel,
  onQuantityChange,
  onRemove,
}: CartLineItemProps) {
  return (
    <article className={styles.root}>
      <div className={styles.media}>
        <Image src={line.image} alt={line.name} ratio="square" rounded />
      </div>

      <div className={styles.body}>
        <Text as="p" size="xs" tone="muted">
          {line.brand}
        </Text>
        <Text as="p" size="md" weight="medium">
          {line.name}
        </Text>
        <PriceTag amount={line.price} size="sm" />
      </div>

      <div className={styles.controls}>
        <QuantityStepper
          value={line.quantity}
          max={line.maxQuantity}
          label={quantityLabel}
          decreaseLabel={decreaseLabel}
          increaseLabel={increaseLabel}
          onChange={(next) => onQuantityChange(line.id, next)}
        />
        <Button variant="ghost" size="sm" onClick={() => onRemove(line.id)}>
          {removeLabel}
        </Button>
      </div>
    </article>
  )
}
