/**
 * Layer: organisms > AddressForm
 * Purpose: shared delivery address fields with validation error slot
 * Used by: Checkout page, Profile page
 * TODO: pincode lookup, default address switch
 */

import { Button, Heading } from "@/components/atoms";
import { Alert, FormField, Input } from "@/components/molecules";
import type { AddressFormProps } from "./AddressForm.Types";
import styles from "./AddressForm.Styles.module.css";

export function AddressForm({
  values,
  error,
  title,
  submitLabel,
  cancelLabel,
  onChange,
  onSubmit,
  onCancel,
}: AddressFormProps) {
  return (
    <form
      className={styles.root}
      aria-label={title}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <Heading level={2} size="md">
        {title}
      </Heading>

      {error ? <Alert tone="danger" title={error} /> : null}

      <div className={styles.grid}>
        <FormField id="address-label" label="Label" required>
          <Input
            id="address-label"
            type="text"
            value={values.label}
            placeholder="Home, Office"
            required
            onChange={(value) => onChange("label", value)}
          />
        </FormField>

        <FormField id="address-phone" label="Phone" required>
          <Input
            id="address-phone"
            type="tel"
            value={values.phone}
            placeholder="+91 90000 11111"
            autoComplete="tel"
            required
            onChange={(value) => onChange("phone", value)}
          />
        </FormField>

        <FormField id="address-line1" label="Address line" required>
          <Input
            id="address-line1"
            type="text"
            value={values.line1}
            placeholder="Flat, building, street"
            autoComplete="address-line1"
            required
            onChange={(value) => onChange("line1", value)}
          />
        </FormField>

        <FormField id="address-city" label="City" required>
          <Input
            id="address-city"
            type="text"
            value={values.city}
            placeholder="Bengaluru"
            autoComplete="address-level2"
            required
            onChange={(value) => onChange("city", value)}
          />
        </FormField>

        <FormField id="address-state" label="State" required>
          <Input
            id="address-state"
            type="text"
            value={values.state}
            placeholder="Karnataka"
            autoComplete="address-level1"
            required
            onChange={(value) => onChange("state", value)}
          />
        </FormField>

        <FormField id="address-pincode" label="Pincode" required>
          <Input
            id="address-pincode"
            type="text"
            value={values.pincode}
            placeholder="560038"
            autoComplete="postal-code"
            required
            onChange={(value) => onChange("pincode", value)}
          />
        </FormField>
      </div>

      <div className={styles.actions}>
        <Button type="submit">{submitLabel}</Button>
        {cancelLabel && onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel}>
            {cancelLabel}
          </Button>
        ) : null}
      </div>
    </form>
  );
}
