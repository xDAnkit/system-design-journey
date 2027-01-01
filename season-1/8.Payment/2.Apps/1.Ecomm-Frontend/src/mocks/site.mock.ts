/**
 * Site chrome copy shared by every page shell.
 * Keeping it here means a page never repeats the footer by hand.
 */

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterColumnCopy {
  id: string;
  title: string;
  items: FooterLink[];
}

export const brandName = "Jaldi-The Late";

export const brandTagline = "Everything you need, delivered in 10 minutes.";

export const footerLegal =
  "Jaldi-The Late demo store. Accounts, cart and orders are saved in this browser only.";

export const footerColumns: FooterColumnCopy[] = [
  {
    id: "shop",
    title: "Shop",
    items: [
      { label: "Home", href: "/" },
      { label: "Catalog", href: "/catalog" },
      { label: "Cart", href: "/cart" },
    ],
  },
  {
    id: "account",
    title: "Account",
    items: [
      { label: "Checkout", href: "/checkout" },
      { label: "Orders", href: "/orders" },
      { label: "Profile", href: "/account/profile" },
    ],
  },
  {
    id: "team",
    title: "Team",
    items: [
      { label: "Admin dashboard", href: "/admin" },
      { label: "Seller centre", href: "/seller" },
    ],
  },
];

export const navLinks: FooterLink[] = [
  { label: "Home", href: "/" },
  { label: "Catalog", href: "/catalog" },
  { label: "Cart", href: "/cart" },
];
