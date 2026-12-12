/**
 * Layer: organisms > HeroBanner
 * Purpose: first screen promotion with one lead action
 * Used by: Home page
 * TODO: image slot, countdown timer
 */

import { Button, Heading, Text } from '@/components/atoms'
import { ButtonGroup } from '@/components/molecules'
import type { HeroBannerProps } from './HeroBanner.Types'
import styles from './HeroBanner.Styles.module.css'

export function HeroBanner({
  eyebrow,
  title,
  body,
  primaryLabel,
  secondaryLabel,
  onPrimary,
  onSecondary,
}: HeroBannerProps) {
  return (
    <section className={styles.root}>
      <Text as="p" size="xs" tone="brand" weight="bold">
        {eyebrow}
      </Text>
      <Heading level={1} size="xl">
        {title}
      </Heading>
      <Text size="md" tone="muted">
        {body}
      </Text>

      <ButtonGroup label={eyebrow}>
        <Button onClick={onPrimary}>{primaryLabel}</Button>
        <Button variant="secondary" onClick={onSecondary}>
          {secondaryLabel}
        </Button>
      </ButtonGroup>
    </section>
  )
}
