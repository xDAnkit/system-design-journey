/**
 * Layer: templates > EmptyState
 * Purpose: page level empty state with an optional action and child slot
 * Used by: Cart empty, Orders empty, Catalog with no result
 * TODO: illustration slot, filter reset action
 */

import { Button, Heading, Text } from '@/components/atoms'
import type { EmptyStateProps } from './EmptyState.Types'
import styles from './EmptyState.Styles.module.css'

export function EmptyState({ title, body, actionLabel, children, onAction }: EmptyStateProps) {
  return (
    <section className={styles.root}>
      <Heading level={1} size="lg">
        {title}
      </Heading>
      <Text size="md" tone="muted">
        {body}
      </Text>

      {actionLabel && onAction ? <Button onClick={onAction}>{actionLabel}</Button> : null}
      {children}
    </section>
  )
}
