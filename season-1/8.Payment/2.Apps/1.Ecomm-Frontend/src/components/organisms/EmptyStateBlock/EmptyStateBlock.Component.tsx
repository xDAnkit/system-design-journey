/**
 * Layer: organisms > EmptyStateBlock
 * Purpose: empty result with one next action
 * Used by: Catalog page, Orders page, admin lists
 * TODO: illustration slot, secondary action
 */

import { Button, Heading, Text } from '@/components/atoms'
import type { EmptyStateBlockProps } from './EmptyStateBlock.Types'
import styles from './EmptyStateBlock.Styles.module.css'

export function EmptyStateBlock({ title, body, actionLabel, hint, onAction }: EmptyStateBlockProps) {
  return (
    <section className={styles.root}>
      <Heading level={2} size="md">
        {title}
      </Heading>
      <Text size="sm" tone="muted">
        {body}
      </Text>

      <Button onClick={onAction}>{actionLabel}</Button>

      {hint ? (
        <Text size="xs" tone="muted">
          {hint}
        </Text>
      ) : null}
    </section>
  )
}
