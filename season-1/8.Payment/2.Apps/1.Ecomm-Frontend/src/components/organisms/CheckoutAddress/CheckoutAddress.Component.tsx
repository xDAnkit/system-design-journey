/**
 * Layer: organisms > CheckoutAddress
 * Purpose: pick a saved delivery address or add a new one
 * Used by: Checkout page
 * TODO: inline add form, serviceability check by pincode
 */

import { Button, Text } from '@/components/atoms'
import { RadioGroup } from '@/components/molecules'
import type { CheckoutAddressProps } from './CheckoutAddress.Types'
import styles from './CheckoutAddress.Styles.module.css'

export function CheckoutAddress({
  addresses,
  selectedId,
  legend,
  addLabel,
  emptyLabel,
  onSelect,
  onAdd,
}: CheckoutAddressProps) {
  const options = addresses.map((address) => ({
    value: address.id,
    label: `${address.label}, ${address.line1}, ${address.city} ${address.pincode}`,
  }))

  return (
    <section className={styles.root} aria-label={legend}>
      {addresses.length === 0 ? (
        <Text size="sm" tone="muted">
          {emptyLabel}
        </Text>
      ) : (
        <RadioGroup
          name="delivery-address"
          legend={legend}
          value={selectedId}
          options={options}
          onChange={onSelect}
        />
      )}

      <Button variant="secondary" size="sm" onClick={onAdd}>
        {addLabel}
      </Button>
    </section>
  )
}
