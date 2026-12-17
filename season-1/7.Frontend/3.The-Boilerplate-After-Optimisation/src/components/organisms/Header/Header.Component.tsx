/**
 * Layer: organisms > Header
 * Purpose: top bar with brand, global search, cart and account menu
 * Used by: MainLayout, AdminLayout, SellerLayout
 * TODO: sticky compact mode on scroll, mobile drawer trigger
 */

import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { Avatar, Badge, Divider, Link, Text } from "@/components/atoms";
import { SearchBox } from "@/components/molecules";
import { useDeliveryLocation, useToast } from "@/context";
import { cx } from "@/utils/ClassNames";
import { AutoComplete } from "../AutoComplete/AutoComplete.Component";
import { LocationPicker } from "../LocationPicker/LocationPicker.Component";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import type { BadgeTone } from "@/components/atoms";
import type { LocationOption, UserRole } from "@/types";
import type { AutoCompleteItem } from "../AutoComplete/AutoComplete.Types";
import type { HeaderProps } from "./Header.Types";
import styles from "./Header.Styles.module.css";

interface AccountLink {
  label: string;
  href: string;
}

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

function accountLinks(role: UserRole): AccountLink[] {
  if (role === "admin") {
    return [
      { label: "Admin dashboard", href: "/admin" },
      { label: "Products", href: "/admin/products" },
      { label: "Orders", href: "/admin/orders" },
      { label: "Customers", href: "/admin/customers" },
    ];
  }

  if (role === "seller") {
    return [
      { label: "Seller dashboard", href: "/seller" },
      { label: "Products", href: "/seller/products" },
    ];
  }

  return [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Orders", href: "/orders" },
    { label: "Profile and addresses", href: "/account/profile" },
  ];
}

function primaryLinks(role: UserRole | undefined): AccountLink[] {
  const links: AccountLink[] = [
    { label: "Home", href: "/" },
    { label: "Catalog", href: "/catalog" },
    { label: "Electronics", href: "/catalog?category=electronics" },
    { label: "Fashion", href: "/catalog?category=fashion" },
    { label: "Home & Kitchen", href: "/catalog?category=home" },
    { label: "Beauty", href: "/catalog?category=beauty" },
    { label: "Grocery", href: "/catalog?category=grocery" },
  ];

  if (role === "admin") {
    links.push({ label: "Admin", href: "/admin" });
  } else if (role === "seller") {
    links.push({ label: "Seller", href: "/seller" });
  } else if (role === "customer") {
    links.push({ label: "Orders", href: "/orders" });
  }

  return links;
}

function isLinkActive(href: string, pathname: string, search: string): boolean {
  if (href === "/") return pathname === "/" && search.length === 0;

  const queryIndex = href.indexOf("?");
  if (queryIndex >= 0) {
    return (
      pathname === href.slice(0, queryIndex) &&
      search === `?${href.slice(queryIndex + 1)}`
    );
  }

  if (href === "/catalog")
    return pathname === "/catalog" && !search.includes("category=");
  return pathname === href;
}

export function Header({
  brand,
  cartCount,
  cartLabel,
  accountLabel,
  accountUser,
  signOutLabel = "Sign out",
  searchValue,
  searchLabel,
  searchPlaceholder,
  searchSubmitLabel,
  searchClearLabel = "Clear search",
  searchSuggestions,
  searchSuggestionsLabel = "Product suggestions",
  searchEmptyLabel,
  onSearch,
  onSearchSubmit,
  onSearchClear,
  onOpenCart,
  onOpenAccount,
  onSignOut,
  children,
}: HeaderProps) {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const { location, locations, selectLocation, detectLocation } =
    useDeliveryLocation();
  const { show } = useToast();
  const [open, setOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const accountRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLDivElement | null>(null);

  const trimmedSearch = searchValue.trim();
  const suggestions = searchSuggestions ?? [];
  const showSuggestions =
    searchOpen && trimmedSearch.length > 0 && searchSuggestions !== undefined;

  function closeSearch() {
    setSearchOpen(false);
    setActiveSuggestion(-1);
  }

  function submitSearch(value: string) {
    closeSearch();
    if (onSearchSubmit) onSearchSubmit(value);
    else onSearch(value);
  }

  function handleSearchChange(value: string) {
    onSearch(value);
    setActiveSuggestion(-1);
    setSearchOpen(value.trim().length > 0);
  }

  function handleSearchClear() {
    onSearch("");
    onSearchClear?.();
    closeSearch();
  }

  function handlePickSuggestion(item: AutoCompleteItem) {
    closeSearch();
    if (item.href) {
      navigate(item.href);
      return;
    }
    submitSearch(item.label);
  }

  function handleSearchKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (!showSuggestions) return;

    if (event.key === "ArrowDown") {
      if (suggestions.length === 0) return;
      event.preventDefault();
      setActiveSuggestion((current) => (current + 1) % suggestions.length);
      return;
    }

    if (event.key === "ArrowUp") {
      if (suggestions.length === 0) return;
      event.preventDefault();
      setActiveSuggestion((current) =>
        current <= 0 ? suggestions.length - 1 : current - 1,
      );
      return;
    }

    if (event.key === "Enter" && activeSuggestion >= 0) {
      const picked = suggestions[activeSuggestion];
      if (!picked) return;
      event.preventDefault();
      handlePickSuggestion(picked);
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      closeSearch();
    }
  }

  function handleSelectLocation(next: LocationOption) {
    selectLocation(next.id);
    show(`Delivering to ${next.area}, ${next.city}.`, "success");
  }

  async function handleDetectLocation() {
    const next = await detectLocation();
    show(`Location set to ${next.area}, ${next.city}.`, "success");
    return next;
  }

  useEffect(() => {
    if (!open && !searchOpen) return;

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (open && accountRef.current && !accountRef.current.contains(target)) {
        setOpen(false);
      }
      if (
        searchOpen &&
        searchRef.current &&
        !searchRef.current.contains(target)
      ) {
        setSearchOpen(false);
        setActiveSuggestion(-1);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      setSearchOpen(false);
      setActiveSuggestion(-1);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, searchOpen]);

  return (
    <>
      <header className={styles.root}>
        <div className={styles.inner}>
          <Link href="/" className={styles.brand} aria-label={brand}>
            <span className={styles.logo} aria-hidden="true">
              <span className={styles.logoWord}>
                <span className={styles.logoJal}>Jal</span>
                <span className={styles.logoDi}>di</span>
              </span>
              <span className={styles.logoSub}>THE LATE</span>
            </span>
          </Link>

          <button
            type="button"
            className={styles.delivery}
            aria-haspopup="dialog"
            aria-expanded={locationOpen}
            onClick={() => setLocationOpen(true)}
          >
            <span className={styles.deliveryPin} aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
            </span>
            <span className={styles.deliveryText}>
              <span className={styles.deliveryTime}>
                Delivery in {location.deliveryMinutes} minutes
              </span>
              <span className={styles.deliveryPlace}>
                {location.area}, {location.city}
              </span>
            </span>
            <span className={styles.deliveryCaret} aria-hidden="true">
              ▾
            </span>
          </button>

          <div className={styles.search} ref={searchRef}>
            <SearchBox
              value={searchValue}
              label={searchLabel}
              placeholder={searchPlaceholder}
              submitLabel={searchSubmitLabel}
              clearLabel={searchClearLabel}
              onChange={handleSearchChange}
              onSubmit={submitSearch}
              onClear={handleSearchClear}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={handleSearchKeyDown}
            />

            {showSuggestions ? (
              <div className={styles.searchPanel}>
                <AutoComplete
                  items={suggestions}
                  label={searchSuggestionsLabel}
                  emptyLabel={
                    searchEmptyLabel ?? `No products match "${trimmedSearch}"`
                  }
                  title={searchSuggestionsLabel}
                  actionLabel={`Search all products for "${trimmedSearch}"`}
                  activeIndex={activeSuggestion}
                  onAction={() => submitSearch(searchValue)}
                  onPick={handlePickSuggestion}
                  onHighlight={setActiveSuggestion}
                />
              </div>
            ) : null}
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              className={cx(styles.action, styles.cartAction)}
              onClick={onOpenCart}
              aria-label={cartLabel}
            >
              <svg
                viewBox="0 0 24 24"
                className={styles.actionIcon}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 8h12l-1 11H7L6 8Z" />
                <path d="M9 8V6a3 3 0 0 1 6 0v2" />
              </svg>
              <span>{cartLabel}</span>
              <span
                className={cx(
                  styles.count,
                  cartCount > 0 && styles.countActive,
                )}
              >
                {cartCount}
              </span>
            </button>

            {accountUser ? (
              <div className={styles.account} ref={accountRef}>
                <button
                  type="button"
                  className={cx(
                    styles.action,
                    styles.accountTrigger,
                    open && styles.accountOpen,
                  )}
                  aria-haspopup="menu"
                  aria-expanded={open}
                  onClick={() => setOpen((value) => !value)}
                >
                  <Avatar name={accountUser.name} size="sm" />
                  <span className={styles.accountText}>
                    <span className={styles.accountName}>{accountLabel}</span>
                    <span className={styles.accountRole}>
                      {ROLE_LABEL[accountUser.role]}
                    </span>
                  </span>
                  <span className={styles.caret} aria-hidden="true">
                    {open ? "▴" : "▾"}
                  </span>
                </button>

                {open ? (
                  <div
                    className={styles.menuPanel}
                    role="menu"
                    aria-label="Account menu"
                  >
                    <div className={styles.menuHead}>
                      <Avatar name={accountUser.name} size="md" />
                      <div className={styles.menuText}>
                        <Text as="p" size="sm" weight="medium" truncate>
                          {accountUser.name}
                        </Text>
                        <Text as="p" size="xs" tone="muted" truncate>
                          {accountUser.email}
                        </Text>
                        <Badge tone={ROLE_TONE[accountUser.role]}>
                          {ROLE_LABEL[accountUser.role]}
                        </Badge>
                      </div>
                    </div>

                    <Divider />

                    <nav aria-label="Account links">
                      <ul className={styles.menuList}>
                        {accountLinks(accountUser.role).map((link) => (
                          <li key={link.href}>
                            <Link href={link.href} className={styles.menuLink}>
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </nav>

                    {onSignOut ? (
                      <>
                        <Divider />
                        <button
                          type="button"
                          className={styles.signOut}
                          role="menuitem"
                          onClick={() => {
                            setOpen(false);
                            onSignOut();
                          }}
                        >
                          {signOutLabel}
                        </button>
                      </>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ) : (
              <button
                type="button"
                className={styles.action}
                onClick={onOpenAccount}
              >
                <span>{accountLabel}</span>
              </button>
            )}
          </div>
        </div>

        <nav aria-label="Primary" className={styles.primaryNav}>
          <ul className={styles.primaryList}>
            {primaryLinks(accountUser?.role).map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cx(
                    styles.primaryLink,
                    isLinkActive(link.href, pathname, search) &&
                      styles.primaryActive,
                  )}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {children ? <div className={styles.nav}>{children}</div> : null}
      </header>

      <LocationPicker
        open={locationOpen}
        selectedId={location.id}
        locations={locations}
        onSelect={handleSelectLocation}
        onDetect={handleDetectLocation}
        onClose={() => setLocationOpen(false)}
      />
    </>
  );
}
