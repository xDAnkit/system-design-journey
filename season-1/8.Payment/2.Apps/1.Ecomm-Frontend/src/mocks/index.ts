/**
 * Mocks are the first data source. Swap them for services last.
 */
export { cartLines } from "./cart.mock";
export type { CartLine } from "./cart.mock";
export { categories } from "./categories.mock";
export type { CategoryItem } from "./categories.mock";
export {
  homeCategoryCopy,
  homeHeroSlides,
  homePopularSearches,
  homeTestimonials,
  homeTrendingCopy,
  homeTrustItems,
} from "./home.mock";
export type {
  HomeCategoryCopy,
  HomeTestimonialCopy,
  HomeTrendingCopy,
  HomeTrustItemCopy,
} from "./home.mock";
export { defaultLocationId, locations } from "./locations.mock";
export { adminOrders } from "./orders-admin.mock";
export { orders } from "./orders.mock";
export { findProduct, products } from "./products.mock";
export { suggestions } from "./search.mock";
export type { Suggestion } from "./search.mock";
export {
  brandName,
  brandTagline,
  footerColumns,
  footerLegal,
  navLinks,
} from "./site.mock";
export type { FooterColumnCopy, FooterLink } from "./site.mock";
export { adminStats, customerStats, sellerStats } from "./stats.mock";
export type { StatItem } from "./stats.mock";
export { addresses, currentUser, users } from "./users.mock";
