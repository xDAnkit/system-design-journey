# Roadmap

The skeleton is in place. Wiring order is bottom to top.

## Blocked on packages

| Need | Package | Files waiting |
| --- | --- | --- |
| Store | @reduxjs/toolkit, react-redux | `src/store/*`, `*.Slice.ts` |
| Side effects | redux-saga | `*.Saga.ts` |
| Tests | vitest, @testing-library/react | `*.Tests.ts`, `src/test/*` |
| Forms | react-hook-form | `AuthForm`, form pages |
| i18n | i18next, react-i18next | `services/i18n`, `useI18N` |

## Built end to end

| Page | Shell | Data |
| --- | --- | --- |
| `public/Home` | MainLayout | `Home.Services.ts` |
| `customer/Catalog/ProductList` | MainLayout | `ProductList.Services.ts` |
| `customer/Cart` | MainLayout | `Cart.Services.ts` |
| `customer/Checkout` | MainLayout | `Checkout.Services.ts` |
| `admin/Dashboard` | AdminLayout | `Dashboard.Services.ts` |

`src/routes/AppRouter.tsx` renders these five through react-router. Other scaffolded pages open as empty shells until they are built.

## Not scaffolded yet

- `customer/Orders/OrderSuccess`
- `customer/Orders/OrderTracking`
- `customer/Orders/OrderSupport`
- `customer/Orders/ReturnRequest`
- `customer/account/Addresses`
- `customer/account/PaymentMethods`
- `customer/Catalog/ProductDetails`
- `customer/Catalog/SearchResults`
- `customer/Catalog/Wishlist`
- `admin/Settings`
- `admin/Inventory`
- `admin/Coupons`
- `admin/Reviews`
- `seller/Orders`
- `seller/Payouts`
- `seller/Settings`
- `public/NotFound`
- `public/Forbidden`

## Order to wire

1. Tokens and atoms, no data.
2. Molecules, then organisms with mocks.
3. Templates and shell layouts.
4. Pages, route by route, mocks first.
5. Services last, one domain at a time, mock removed in the same change.
