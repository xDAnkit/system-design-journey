# Roadmap

The skeleton is in place. Wiring order is bottom to top.

## Blocked on packages

| Need         | Package                        | Files waiting               |
| ------------ | ------------------------------ | --------------------------- |
| Store        | @reduxjs/toolkit, react-redux  | `src/store/*`, `*.Slice.ts` |
| Side effects | redux-saga                     | `*.Saga.ts`                 |
| Tests        | vitest, @testing-library/react | `*.Tests.ts`, `src/test/*`  |
| Forms        | react-hook-form                | `AuthForm`, form pages      |
| i18n         | i18next, react-i18next         | `services/i18n`, `useI18N`  |

## Built end to end

| Page                              | Shell       | Data                         |
| --------------------------------- | ----------- | ---------------------------- |
| `public/Home`                     | MainLayout  | `Home.Services.ts`           |
| `customer/Catalog/ProductList`    | MainLayout  | `ProductList.Services.ts`    |
| `customer/Catalog/ProductDetails` | MainLayout  | `ProductDetails.Services.ts` |
| `customer/Cart`                   | MainLayout  | `Cart.Services.ts`           |
| `customer/Checkout`               | MainLayout  | `Checkout.Services.ts`       |
| `customer/account/Signin`         | AuthLayout  | `Signin.Services.ts`         |
| `customer/account/Signup`         | AuthLayout  | `Signup.Services.ts`         |
| `customer/account/VerifyOtp`      | AuthLayout  | `VerifyOtp.Services.ts`      |
| `customer/account/ResetPassword`  | AuthLayout  | `ResetPassword.Services.ts`  |
| `customer/account/Profile`        | MainLayout  | `Profile.Services.ts`        |
| `customer/Dashboard`              | MainLayout  | `Dashboard.Services.ts`      |
| `customer/Orders/OrderList`       | MainLayout  | `OrderList.Services.ts`      |
| `customer/Orders/OrderDetails`    | MainLayout  | `OrderDetails.Services.ts`   |
| `admin/Dashboard`                 | AdminLayout | `Dashboard.Services.ts`      |
| `admin/Products`                  | AdminLayout | `Products.Services.ts`       |
| `admin/Orders`                    | AdminLayout | `Orders.Services.ts`         |
| `admin/Customers`                 | AdminLayout | `Customers.Services.ts`      |
| `seller/Dashboard`                | AdminLayout | `Dashboard.Services.ts`      |
| `seller/Products`                 | AdminLayout | `Products.Services.ts`       |

`src/routes/AppRouter.tsx` renders all of these through react-router and the role
guards. Other scaffolded folders stay as `index.ts` markers until they are built.

## Not scaffolded yet

- `public/NotFound`
- `public/Forbidden`
- `customer/Catalog/SearchResults`
- `customer/Catalog/Wishlist`
- `customer/Orders/ReturnRequest`
- `customer/account/PaymentMethods`
- `admin/Inventory`
- `admin/Coupons`
- `admin/Reviews`
- `admin/Settings`
- `seller/Orders`
- `seller/Payouts`
- `seller/Settings`

## Order to wire

1. Tokens and atoms, no data.
2. Molecules, then organisms with mocks.
3. Templates and shell layouts.
4. Pages, route by route, mocks first.
5. Services last, one domain at a time, mock removed in the same change.
