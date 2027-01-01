/**
 * Layer: organisms > CheckoutPayment
 * Purpose: pick one payment method and show its hint
 * Used by: Checkout page
 * TODO: card form fields, saved cards, upi id input
 */

import { Text } from '@/components/atoms'
import { Alert, RadioGroup } from '@/components/molecules'
import type { CheckoutPaymentProps } from './CheckoutPayment.Types'
import styles from './CheckoutPayment.Styles.module.css'

export function CheckoutPayment({ methods, selectedId, legend, note, onSelect }: CheckoutPaymentProps) {
  const active = methods.find((method) => method.id === selectedId)
  const options = methods.map((method) => ({ value: method.id, label: method.label }))

  return (
    <section className={styles.root} aria-label={legend}>
      <RadioGroup
        name="payment-method"
        legend={legend}
        value={selectedId}
        options={options}
        onChange={onSelect}
      />

      {active ? (
        <Text size="sm" tone="muted">
          {active.hint}
        </Text>
      ) : null}

      <Alert tone="info" title={note} />
    </section>
  )
}
