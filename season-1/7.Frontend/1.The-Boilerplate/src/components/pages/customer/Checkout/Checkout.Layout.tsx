/**
 * Layer: pages > customer/Checkout
 * Purpose: address, payment and place order
 * Used by: App
 * TODO: call a place order service and route to the order page
 */

import { useState } from 'react'
import { Heading, Text } from '@/components/atoms'
import {
  CartSummary,
  CheckoutAddress,
  CheckoutPayment,
  Footer,
  Header,
} from '@/components/organisms'
import { EmptyState, MainLayout } from '@/components/templates'
import type { CheckoutLine, CheckoutProps, CheckoutSummary } from './Checkout.Types'
import { loadCheckout } from './Checkout.Services'
import styles from './Checkout.Styles.module.css'

const PAYMENT_METHODS = [
  { id: 'upi', label: 'UPI', hint: 'Pay with any UPI app' },
  { id: 'card', label: 'Card', hint: 'Visa, Mastercard and RuPay' },
  { id: 'cod', label: 'Cash on delivery', hint: 'Pay when the parcel arrives' },
]

function buildSummary(lines: CheckoutLine[]): CheckoutSummary {
  const itemsTotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0)
  const discount = itemsTotal >= 5000 ? 500 : 0
  const shipping = itemsTotal === 0 || itemsTotal >= 4999 ? 0 : 79
  const tax = Math.round(itemsTotal * 0.05)

  return { itemsTotal, discount, shipping, tax, total: itemsTotal - discount + shipping + tax }
}

export function Checkout({ onNavigate }: CheckoutProps) {
  const { brand, tagline, legal, columns, addresses, lines } = loadCheckout()
  const [addressId, setAddressId] = useState(addresses[0].id)
  const [paymentId, setPaymentId] = useState(PAYMENT_METHODS[0].id)
  const [placed, setPlaced] = useState(false)
  const summary = buildSummary(lines)

  return (
    <MainLayout
      header={
        <Header
          brand={brand}
          cartCount={lines.length}
          cartLabel="Cart"
          accountLabel="Account"
          searchValue=""
          searchLabel="Search products"
          searchPlaceholder="Search headphones, shirts, lamps"
          searchSubmitLabel="Search"
          onSearch={() => onNavigate('/catalog')}
          onOpenCart={() => onNavigate('/cart')}
          onOpenAccount={() => onNavigate('/signin')}
        />
      }
      footer={
        <Footer brand={brand} tagline={tagline} columns={columns} legal={legal} />
      }
    >
      <div className={styles.root}>
        <div className={styles.intro}>
          <Heading level={1} size="lg">
            Checkout
          </Heading>
          <Text size="sm" tone="muted">
            Two steps left: confirm the address and pick a payment method.
          </Text>
        </div>

        {placed ? (
          <EmptyState
            title="Order placed"
            body="This is a demo, so nothing was charged and no parcel is on the way."
            actionLabel="Back to home"
            onAction={() => onNavigate('/home')}
          />
        ) : (
          <div className={styles.layout}>
            <div className={styles.panels}>
              <CheckoutAddress
                addresses={addresses}
                selectedId={addressId}
                legend="Delivery address"
                addLabel="Add a new address"
                emptyLabel="No saved addresses yet."
                onSelect={setAddressId}
                onAdd={() => onNavigate('/signin')}
              />

              <CheckoutPayment
                methods={PAYMENT_METHODS}
                selectedId={paymentId}
                legend="Payment method"
                note="No card details are stored in this demo."
                onSelect={setPaymentId}
              />
            </div>

            <aside className={styles.summary} aria-label="Order summary">
              <CartSummary
                itemsTotal={summary.itemsTotal}
                discount={summary.discount}
                shipping={summary.shipping}
                tax={summary.tax}
                total={summary.total}
                labels={{
                  title: 'Order summary',
                  items: 'Items',
                  discount: 'Discount',
                  shipping: 'Shipping',
                  tax: 'Tax',
                  total: 'Total',
                  checkout: 'Place order',
                  freeShipping: 'Free',
                }}
                onCheckout={() => setPlaced(true)}
              />
            </aside>
          </div>
        )}
      </div>
    </MainLayout>
  )
}
