/**
 * Layer: pages > customer/Cart
 * Purpose: edit the cart and see totals
 * Used by: App
 * TODO: persist lines in a cart store once one exists
 */

import { useMemo, useState } from 'react'
import { Heading, Text } from '@/components/atoms'
import { CartLineItem, CartSummary, Footer, Header } from '@/components/organisms'
import { EmptyState, MainLayout } from '@/components/templates'
import type { CartLine, CartProps, CartTotals } from './Cart.Types'
import { loadCart } from './Cart.Services'
import styles from './Cart.Styles.module.css'

const FREE_SHIPPING_FROM = 4999
const SHIPPING_FEE = 79
const FLAT_DISCOUNT = 500
const DISCOUNT_FROM = 5000
const TAX_RATE = 0.05

export function Cart({ onNavigate }: CartProps) {
  const { brand, tagline, legal, columns, lines: seedLines } = loadCart()
  const [lines, setLines] = useState<CartLine[]>(seedLines)

  const totals = useMemo<CartTotals>(() => {
    const itemsTotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0)
    const discount = itemsTotal >= DISCOUNT_FROM ? FLAT_DISCOUNT : 0
    const shipping = itemsTotal === 0 || itemsTotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE
    const tax = Math.round(itemsTotal * TAX_RATE)

    return { itemsTotal, discount, shipping, tax, total: itemsTotal - discount + shipping + tax }
  }, [lines])

  function changeQuantity(id: string, quantity: number) {
    setLines((current) =>
      current.map((line) =>
        line.id === id
          ? { ...line, quantity: Math.min(Math.max(1, quantity), line.maxQuantity) }
          : line,
      ),
    )
  }

  function removeLine(id: string) {
    setLines((current) => current.filter((line) => line.id !== id))
  }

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
            Your cart
          </Heading>
          <Text size="sm" tone="muted">
            {lines.length} line{lines.length === 1 ? '' : 's'} ready to check out.
          </Text>
        </div>

        {lines.length === 0 ? (
          <EmptyState
            title="Your cart is empty"
            body="Add a product from the catalog to see it here."
            actionLabel="Browse the catalog"
            onAction={() => onNavigate('/catalog')}
          />
        ) : (
          <div className={styles.layout}>
            <ul className={styles.lines}>
              {lines.map((line) => (
                <li key={line.id}>
                  <CartLineItem
                    line={{
                      id: line.id,
                      name: line.product.name,
                      brand: line.product.brand,
                      image: line.product.image,
                      price: line.product.price,
                      quantity: line.quantity,
                      maxQuantity: line.maxQuantity,
                    }}
                    quantityLabel="Quantity"
                    decreaseLabel="Decrease quantity"
                    increaseLabel="Increase quantity"
                    removeLabel="Remove item"
                    onQuantityChange={changeQuantity}
                    onRemove={removeLine}
                  />
                </li>
              ))}
            </ul>

            <aside className={styles.summary} aria-label="Order summary">
              <CartSummary
                itemsTotal={totals.itemsTotal}
                discount={totals.discount}
                shipping={totals.shipping}
                tax={totals.tax}
                total={totals.total}
                labels={{
                  title: 'Order summary',
                  items: 'Items',
                  discount: 'Discount',
                  shipping: 'Shipping',
                  tax: 'Tax',
                  total: 'Total',
                  checkout: 'Go to checkout',
                  freeShipping: 'Free',
                }}
                onCheckout={() => onNavigate('/checkout')}
              />
            </aside>
          </div>
        )}
      </div>
    </MainLayout>
  )
}
