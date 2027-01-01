/**
 * Layer: organisms > CartSummary
 * Purpose: money rows and the checkout action
 * Used by: Cart page, Checkout page
 * TODO: coupon input slot, savings highlight
 */

import { Button, Divider, Heading, Text } from '@/components/atoms'
import { formatCurrency } from '@/utils/Format'
import type { CartSummaryProps } from './CartSummary.Types'
import styles from './CartSummary.Styles.module.css'

export function CartSummary({
  itemsTotal,
  discount,
  shipping,
  tax,
  total,
  labels,
  onCheckout,
}: CartSummaryProps) {
  return (
    <section className={styles.root} aria-label={labels.title}>
      <Heading level={2} size="md">
        {labels.title}
      </Heading>

      <dl className={styles.rows}>
        <div className={styles.row}>
          <dt>{labels.items}</dt>
          <dd>{formatCurrency(itemsTotal)}</dd>
        </div>
        <div className={styles.row}>
          <dt>{labels.discount}</dt>
          <dd>{formatCurrency(-discount)}</dd>
        </div>
        <div className={styles.row}>
          <dt>{labels.shipping}</dt>
          <dd>{shipping === 0 ? labels.freeShipping : formatCurrency(shipping)}</dd>
        </div>
        <div className={styles.row}>
          <dt>{labels.tax}</dt>
          <dd>{formatCurrency(tax)}</dd>
        </div>
      </dl>

      <Divider />

      <div className={styles.totalRow}>
        <Text as="span" size="md" weight="bold">
          {labels.total}
        </Text>
        <Text as="span" size="lg" weight="bold">
          {formatCurrency(total)}
        </Text>
      </div>

      <Button fullWidth onClick={onCheckout}>
        {labels.checkout}
      </Button>
    </section>
  )
}
