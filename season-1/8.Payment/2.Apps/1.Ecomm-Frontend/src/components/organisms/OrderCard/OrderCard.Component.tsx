/**
 * Layer: organisms > OrderCard
 * Purpose: one order row in the customer or admin list
 * Used by: customer Orders page, admin Orders page
 * TODO: reorder button, invoice download
 */

import { Badge, Button, Text } from '@/components/atoms'
import { PriceTag } from '@/components/molecules'
import type { BadgeTone } from '@/components/atoms'
import { formatDay } from '@/utils/Date'
import type { OrderSummary } from '@/types'
import type { OrderCardProps } from './OrderCard.Types'
import styles from './OrderCard.Styles.module.css'

const tones: Record<OrderSummary['status'], BadgeTone> = {
  placed: 'brand',
  packed: 'warning',
  shipped: 'brand',
  delivered: 'success',
  cancelled: 'danger',
}

export function OrderCard({
  order,
  statusLabel,
  itemsText,
  placedLabel,
  openLabel,
  onOpen,
}: OrderCardProps) {
  return (
    <article className={styles.root}>
      <div className={styles.head}>
        <Text as="p" size="sm" weight="bold">
          {order.id}
        </Text>
        <Badge tone={tones[order.status]}>{statusLabel}</Badge>
      </div>

      <dl className={styles.meta}>
        <div>
          <dt>{placedLabel}</dt>
          <dd>{formatDay(order.placedAt)}</dd>
        </div>
        <div>
          <dt>{itemsText}</dt>
          <dd>{order.itemCount}</dd>
        </div>
      </dl>

      <div className={styles.foot}>
        <PriceTag amount={order.total} size="md" />
        <Button variant="secondary" size="sm" onClick={() => onOpen(order.id)}>
          {openLabel}
        </Button>
      </div>
    </article>
  )
}
