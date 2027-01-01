/**
 * Layer: pages > customer/Cart
 * Purpose: edit the cart and see totals
 * Used by: App
 */

import { useMemo, useState } from "react";
import { Heading, Text } from "@/components/atoms";
import {
  CartLineItem,
  CartSummary,
  Footer,
  Header,
} from "@/components/organisms";
import { EmptyState, MainLayout } from "@/components/templates";
import { useAuth, useCart, useToast } from "@/context";
import { accountLabel, roleHomePath } from "@/utils";
import type { CartProps, CartTotals } from "./Cart.Types";
import { calculateTotals, loadCart } from "./Cart.Services";
import styles from "./Cart.Styles.module.css";

export function Cart({ onNavigate }: CartProps) {
  const { user, signOut } = useAuth();
  const { lines, itemCount, changeQuantity, removeLine } = useCart();
  const { show } = useToast();
  const [query, setQuery] = useState("");
  const { brand, tagline, legal, columns } = loadCart();
  const totals = useMemo<CartTotals>(() => calculateTotals(lines), [lines]);

  function handleSearchSubmit(value: string) {
    const needle = value.trim();
    onNavigate(
      needle ? `/catalog?q=${encodeURIComponent(needle)}` : "/catalog",
    );
  }

  function handleSignOut() {
    signOut();
    show("Signed out.", "info");
    onNavigate("/");
  }

  return (
    <MainLayout
      header={
        <Header
          brand={brand}
          cartCount={itemCount}
          cartLabel="Cart"
          accountLabel={accountLabel(user?.name)}
          accountUser={user}
          signOutLabel="Sign out"
          searchValue={query}
          searchLabel="Search products"
          searchPlaceholder="Search for anything you need"
          searchSubmitLabel="Search"
          onSearch={setQuery}
          onSearchSubmit={handleSearchSubmit}
          onOpenCart={() => onNavigate("/cart")}
          onOpenAccount={() =>
            onNavigate(user ? roleHomePath(user.role) : "/pay/login")
          }
          onSignOut={handleSignOut}
        />
      }
      footer={
        <Footer
          brand={brand}
          tagline={tagline}
          columns={columns}
          legal={legal}
        />
      }
    >
      <div className={styles.root}>
        <div className={styles.intro}>
          <Heading level={1} size="lg">
            Your cart
          </Heading>
          <Text size="sm" tone="muted">
            {itemCount} item{itemCount === 1 ? "" : "s"} in {lines.length} line
            {lines.length === 1 ? "" : "s"} ready to check out.
          </Text>
        </div>

        {lines.length === 0 ? (
          <EmptyState
            title="Your cart is empty"
            body="Add a product from the catalog to see it here."
            actionLabel="Browse the catalog"
            onAction={() => onNavigate("/catalog")}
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
                  title: "Order summary",
                  items: "Items",
                  discount: "Discount",
                  shipping: "Shipping",
                  tax: "Tax",
                  total: "Total",
                  checkout: "Go to checkout",
                  freeShipping: "Free",
                }}
                onCheckout={() => onNavigate("/checkout")}
              />
            </aside>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
