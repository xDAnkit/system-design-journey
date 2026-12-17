/**
 * Layer: pages > customer/Checkout
 * Purpose: address, payment and place order
 * Used by: App
 */

import { useState } from "react";
import { Button, Heading, Text } from "@/components/atoms";
import { Alert } from "@/components/molecules";
import {
  AddressForm,
  CartSummary,
  CheckoutAddress,
  CheckoutPayment,
  Dialog,
  Footer,
  Header,
} from "@/components/organisms";
import { EmptyState, MainLayout } from "@/components/templates";
import { useAuth, useCart, useToast } from "@/context";
import { accountLabel, roleHomePath } from "@/utils";
import type { AddressField, AddressFormValues } from "@/components/organisms";
import type { AddressSummary } from "@/types";
import type { CheckoutProps } from "./Checkout.Types";
import {
  buildSummary,
  createAddress,
  loadAddresses,
  loadCheckout,
  submitOrder,
  validateAddress,
} from "./Checkout.Services";
import styles from "./Checkout.Styles.module.css";

const PAYMENT_METHODS = [
  { id: "upi", label: "UPI", hint: "Pay with any UPI app" },
  { id: "card", label: "Card", hint: "Visa, Mastercard and RuPay" },
  { id: "cod", label: "Cash on delivery", hint: "Pay when the parcel arrives" },
];

const NEW_ADDRESS: AddressFormValues = {
  label: "",
  line1: "",
  city: "",
  state: "",
  pincode: "",
  phone: "",
};

export function Checkout({ onNavigate }: CheckoutProps) {
  const { user, signOut } = useAuth();
  const { lines, itemCount, clearCart } = useCart();
  const { show } = useToast();
  const [query, setQuery] = useState("");
  const { brand, tagline, legal, columns } = loadCheckout();
  const initialAddresses = user ? loadAddresses(user.id) : [];
  const [addresses, setAddresses] =
    useState<AddressSummary[]>(initialAddresses);
  const [addressId, setAddressId] = useState(initialAddresses[0]?.id ?? "");
  const [paymentId, setPaymentId] = useState(PAYMENT_METHODS[0].id);
  const [error, setError] = useState<string | undefined>(undefined);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formValues, setFormValues] = useState<AddressFormValues>(NEW_ADDRESS);
  const [formError, setFormError] = useState<string | undefined>(undefined);
  const summary = buildSummary(lines);

  function handleSearchSubmit(value: string) {
    const needle = value.trim();
    onNavigate(
      needle ? `/catalog?q=${encodeURIComponent(needle)}` : "/catalog",
    );
  }

  function openAddAddress() {
    setFormValues(NEW_ADDRESS);
    setFormError(undefined);
    setDialogOpen(true);
  }

  function handleAddressChange(field: AddressField, value: string) {
    setFormValues((current) => ({ ...current, [field]: value }));
  }

  function handleSaveAddress() {
    if (!user) return;
    const problem = validateAddress(formValues);
    if (problem) {
      setFormError(problem);
      return;
    }

    const saved = createAddress(user.id, formValues);
    setAddresses((current) => [...current, saved]);
    setAddressId(saved.id);
    setDialogOpen(false);
    setFormError(undefined);
    show("Address saved.", "success");
  }

  function handlePlaceOrder() {
    setError(undefined);
    if (!user) {
      onNavigate("/signin");
      return;
    }
    if (lines.length === 0) {
      setError("Your cart is empty. Add a product before placing an order.");
      return;
    }

    const address = addresses.find((item) => item.id === addressId);
    if (!address) {
      setError("Choose or add a delivery address first.");
      return;
    }

    const method =
      PAYMENT_METHODS.find((item) => item.id === paymentId) ??
      PAYMENT_METHODS[0];

    try {
      const order = submitOrder({
        userId: user.id,
        userName: user.name,
        lines,
        address,
        paymentMethod: method.label,
      });
      clearCart();
      show(`Order ${order.id} placed.`, "success");
      onNavigate(`/orders/${order.id}?placed=1`);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Unable to place the order right now.",
      );
    }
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
            onNavigate(user ? roleHomePath(user.role) : "/signin")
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
            Checkout
          </Heading>
          <Text size="sm" tone="muted">
            Confirm the delivery address and pick a payment method.
          </Text>
        </div>

        {lines.length === 0 ? (
          <EmptyState
            title="Your cart is empty"
            body="Add something to the cart before checking out."
            actionLabel="Browse the catalog"
            onAction={() => onNavigate("/catalog")}
          />
        ) : (
          <>
            {error ? <Alert tone="danger" title={error} /> : null}

            <div className={styles.layout}>
              <div className={styles.panels}>
                <CheckoutAddress
                  addresses={addresses}
                  selectedId={addressId}
                  legend="Delivery address"
                  addLabel="Add a new address"
                  emptyLabel="No saved addresses yet."
                  onSelect={setAddressId}
                  onAdd={openAddAddress}
                />

                <CheckoutPayment
                  methods={PAYMENT_METHODS}
                  selectedId={paymentId}
                  legend="Payment method"
                  note="This is a demo checkout. No card details are stored or charged."
                  onSelect={setPaymentId}
                />
              </div>

              <aside className={styles.summary} aria-label="Order summary">
                <div className={styles.summaryStack}>
                  <CartSummary
                    itemsTotal={summary.itemsTotal}
                    discount={summary.discount}
                    shipping={summary.shipping}
                    tax={summary.tax}
                    total={summary.total}
                    labels={{
                      title: "Order summary",
                      items: "Items",
                      discount: "Discount",
                      shipping: "Shipping",
                      tax: "Tax",
                      total: "Total",
                      checkout: "Place order",
                      freeShipping: "Free",
                    }}
                    onCheckout={handlePlaceOrder}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onNavigate("/cart")}
                  >
                    Back to cart
                  </Button>
                </div>
              </aside>
            </div>
          </>
        )}

        <Dialog
          open={dialogOpen}
          title="Add a new address"
          description="Deliveries in this demo stay in your browser."
          closeLabel="Close"
          onClose={() => setDialogOpen(false)}
        >
          <AddressForm
            values={formValues}
            error={formError}
            title="Address details"
            submitLabel="Save address"
            cancelLabel="Cancel"
            onChange={handleAddressChange}
            onSubmit={handleSaveAddress}
            onCancel={() => setDialogOpen(false)}
          />
        </Dialog>
      </div>
    </MainLayout>
  );
}
