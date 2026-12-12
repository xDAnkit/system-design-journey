/**
 * Layer: organisms > OrderSupport
 * Purpose: raise a support request for an order or account issue
 * Used by: Order details page, account Help page
 * TODO: attach screenshot, ticket history list
 */

import { Button, Heading, Text } from '@/components/atoms'
import { FormField, Select, Textarea } from '@/components/molecules'
import type { OrderSupportProps } from './OrderSupport.Types'
import styles from './OrderSupport.Styles.module.css'

export function OrderSupport({
  title,
  hint,
  topics,
  topicValue,
  topicLabel,
  messageLabel,
  messageValue,
  messagePlaceholder,
  submitLabel,
  onChangeTopic,
  onChangeMessage,
  onSubmit,
}: OrderSupportProps) {
  return (
    <form
      className={styles.root}
      aria-label={title}
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      <Heading level={2} size="md">
        {title}
      </Heading>
      <Text size="sm" tone="muted">
        {hint}
      </Text>

      <FormField id="support-topic" label={topicLabel} required>
        <Select
          id="support-topic"
          label={topicLabel}
          value={topicValue}
          options={topics}
          onChange={onChangeTopic}
        />
      </FormField>

      <FormField id="support-message" label={messageLabel} required>
        <Textarea
          id="support-message"
          value={messageValue}
          placeholder={messagePlaceholder}
          rows={4}
          maxLength={600}
          ariaLabel={messageLabel}
          onChange={onChangeMessage}
        />
      </FormField>

      <Button type="submit" disabled={messageValue.trim().length === 0}>
        {submitLabel}
      </Button>
    </form>
  )
}
