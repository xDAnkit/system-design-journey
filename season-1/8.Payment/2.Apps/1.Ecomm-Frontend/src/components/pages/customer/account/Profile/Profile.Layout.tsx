/**
 * Layer: pages > customer/account/Profile
 * Purpose: edit account details and manage saved delivery addresses
 * Used by: App
 */

import { useState } from "react";
import { Avatar, Badge, Button, Heading, Text } from "@/components/atoms";
import { Alert, FormField, Input } from "@/components/molecules";
import { AddressForm, Dialog, Footer, Header } from "@/components/organisms";
import { ConfirmDialog, MainLayout } from "@/components/templates";
import { useAuth, useCart, useToast } from "@/context";
import { accountLabel, roleHomePath } from "@/utils";
import type { BadgeTone } from "@/components/atoms";
import type { AddressField, AddressFormValues } from "@/components/organisms";
import type { AddressSummary, UserRole } from "@/types";
import type { ProfileProps } from "./Profile.Types";
import {
  createAddress,
  deleteAddress,
  loadAddresses,
  loadProfileChrome,
  validateAddress,
  validateProfile,
} from "./Profile.Services";
import styles from "./Profile.Styles.module.css";

const ROLE_LABEL: Record<UserRole, string> = {
  customer: "Customer",
  admin: "Admin",
  seller: "Seller",
};

const ROLE_TONE: Record<UserRole, BadgeTone> = {
  customer: "brand",
  admin: "success",
  seller: "warning",
};

const NEW_ADDRESS: AddressFormValues = {
  label: "",
  line1: "",
  city: "",
  state: "",
  pincode: "",
  phone: "",
};

export function Profile({ onNavigate }: ProfileProps) {
  const { user, updateProfile, signOut } = useAuth();
  const { itemCount } = useCart();
  const { show } = useToast();
  const [query, setQuery] = useState("");
  const { brand, tagline, legal, columns } = loadProfileChrome();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [profileError, setProfileError] = useState<string | undefined>(
    undefined,
  );
  const [addresses, setAddresses] = useState<AddressSummary[]>(() =>
    user ? loadAddresses(user.id) : [],
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formValues, setFormValues] = useState<AddressFormValues>(NEW_ADDRESS);
  const [formError, setFormError] = useState<string | undefined>(undefined);
  const [removeId, setRemoveId] = useState<string | null>(null);

  if (!user) return null;

  const userId = user.id;

  function handleSearchSubmit(value: string) {
    const needle = value.trim();
    onNavigate(
      needle ? `/catalog?q=${encodeURIComponent(needle)}` : "/catalog",
    );
  }

  function handleSaveProfile() {
    const problem = validateProfile(name, phone);
    if (problem) {
      setProfileError(problem);
      return;
    }

    try {
      updateProfile({ name, phone });
      setProfileError(undefined);
      show("Profile updated.", "success");
    } catch (caught) {
      setProfileError(
        caught instanceof Error
          ? caught.message
          : "Unable to update the profile.",
      );
    }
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
    const problem = validateAddress(formValues);
    if (problem) {
      setFormError(problem);
      return;
    }

    const saved = createAddress(userId, formValues);
    setAddresses((current) => [...current, saved]);
    setDialogOpen(false);
    setFormError(undefined);
    show("Address saved.", "success");
  }

  function handleRemoveAddress() {
    if (!removeId) return;
    const next = deleteAddress(userId, removeId);
    setAddresses(next);
    setRemoveId(null);
    show("Address removed.", "info");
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
          accountLabel={accountLabel(user.name)}
          accountUser={user}
          signOutLabel="Sign out"
          searchValue={query}
          searchLabel="Search products"
          searchPlaceholder="Search for anything you need"
          searchSubmitLabel="Search"
          onSearch={setQuery}
          onSearchSubmit={handleSearchSubmit}
          onOpenCart={() => onNavigate("/cart")}
          onOpenAccount={() => onNavigate(roleHomePath(user.role))}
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
            Profile
          </Heading>
          <Text size="sm" tone="muted">
            Manage your account details, saved addresses and session.
          </Text>
        </div>

        <section className={styles.identity} aria-label="Account summary">
          <Avatar name={user.name} size="lg" />
          <div className={styles.identityText}>
            <div className={styles.identityHead}>
              <Heading level={2} size="md">
                {user.name}
              </Heading>
              <Badge tone={ROLE_TONE[user.role]}>{ROLE_LABEL[user.role]}</Badge>
            </div>
            <Text size="sm" tone="muted">
              {user.email}
            </Text>
            {user.phone ? (
              <Text size="sm" tone="muted">
                {user.phone}
              </Text>
            ) : null}
          </div>
          <div className={styles.identityActions}>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onNavigate("/dashboard")}
            >
              Dashboard
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onNavigate("/orders")}
            >
              Orders
            </Button>
          </div>
        </section>

        <div className={styles.layout}>
          <div className={styles.stack}>
            <section className={styles.card} aria-label="Account details">
              <Heading level={2} size="md">
                Account details
              </Heading>
              <Text size="sm" tone="muted">
                Signed in as {user.email}
              </Text>

              {profileError ? (
                <Alert tone="danger" title={profileError} />
              ) : null}

              <form
                className={styles.form}
                aria-label="Profile details"
                onSubmit={(event) => {
                  event.preventDefault();
                  handleSaveProfile();
                }}
              >
                <FormField id="profile-name" label="Full name" required>
                  <Input
                    id="profile-name"
                    type="text"
                    value={name}
                    autoComplete="name"
                    required
                    onChange={setName}
                  />
                </FormField>

                <FormField
                  id="profile-phone"
                  label="Phone"
                  hint="Used for delivery updates."
                >
                  <Input
                    id="profile-phone"
                    type="tel"
                    value={phone}
                    placeholder="+91 90000 11111"
                    autoComplete="tel"
                    onChange={setPhone}
                  />
                </FormField>

                <div className={styles.actions}>
                  <Button type="submit">Save profile</Button>
                </div>
              </form>
            </section>

            <section className={styles.card} aria-label="Session">
              <Heading level={2} size="md">
                Session
              </Heading>
              <Text size="sm" tone="muted">
                You are signed in on this device as {user.email}. Signing out
                clears the session and returns you to the store.
              </Text>
              <div className={styles.actions}>
                <Button type="button" variant="danger" onClick={handleSignOut}>
                  Sign out
                </Button>
              </div>
            </section>
          </div>

          <section className={styles.card} aria-label="Saved addresses">
            <div className={styles.cardHead}>
              <Heading level={2} size="md">
                Saved addresses
              </Heading>
              <Button variant="secondary" size="sm" onClick={openAddAddress}>
                Add address
              </Button>
            </div>

            {addresses.length === 0 ? (
              <Text size="sm" tone="muted">
                No saved addresses yet. Add one to speed up checkout.
              </Text>
            ) : (
              <ul className={styles.addresses}>
                {addresses.map((address) => (
                  <li key={address.id} className={styles.address}>
                    <div className={styles.addressBody}>
                      <Text size="sm" weight="bold">
                        {address.label}
                      </Text>
                      <Text size="sm" tone="muted">
                        {address.line1}, {address.city}, {address.state}{" "}
                        {address.pincode}
                      </Text>
                      <Text size="sm" tone="muted">
                        {address.phone}
                      </Text>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setRemoveId(address.id)}
                    >
                      Remove
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <Dialog
          open={dialogOpen}
          title="Add a new address"
          description="This address is saved in your browser for checkout."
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

        <ConfirmDialog
          open={Boolean(removeId)}
          title="Remove this address?"
          body="You can add it again later from the profile page."
          confirmLabel="Remove"
          cancelLabel="Cancel"
          danger
          onConfirm={handleRemoveAddress}
          onCancel={() => setRemoveId(null)}
        />
      </div>
    </MainLayout>
  );
}
