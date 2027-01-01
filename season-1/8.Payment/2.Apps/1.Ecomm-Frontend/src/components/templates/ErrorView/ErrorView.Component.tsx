/**
 * Layer: templates > ErrorView
 * Purpose: full page error state with retry and home actions
 * Used by: ErrorBoundary fallback, 500 route, failed fetch
 * TODO: error code line, support link
 */

import { Button, Heading, Text } from '@/components/atoms'
import { ButtonGroup } from '@/components/molecules'
import type { ErrorViewProps } from './ErrorView.Types'
import styles from './ErrorView.Styles.module.css'

export function ErrorView({
  title,
  body,
  retryLabel,
  homeLabel,
  onRetry,
  onHome,
}: ErrorViewProps) {
  return (
    <section className={styles.root} role="alert">
      <Heading level={1} size="lg">
        {title}
      </Heading>
      <Text size="md" tone="muted">
        {body}
      </Text>

      <ButtonGroup label={title}>
        <Button onClick={onRetry}>{retryLabel}</Button>
        <Button variant="secondary" onClick={onHome}>
          {homeLabel}
        </Button>
      </ButtonGroup>
    </section>
  )
}
