# Ecomm Frontend

Jaldi storefront (React 19, Vite 8, TypeScript 7) plus the backend-driven payment area under `/pay/*`.

Port: `5173`

## Start

Run from this folder.

| Step | Command | What it does |
|---|---|---|
| 1 | `pnpm install` | Installs dependencies. |
| 2 | `pnpm dev` | Starts Vite on `http://localhost:5173`. |
| 3 | `pnpm build` | Runs `tsc -b`, builds, then compresses `dist`. |

Other scripts: `pnpm lint` (oxlint), `pnpm check:structure` (folder rules), `pnpm preview`.

## What needs to run

| Service | URL | Notes |
|---|---|---|
| Frontend | `http://localhost:5173` | Start with `pnpm dev`. |
| Payment backend | `http://127.0.0.1:7001` | Start from `../2.Ecomm-Backend`. |
| Mock gateway | `http://127.0.0.1:8001` | Start from `../3.Payment-Gateway-App`. |

Backend URL comes from `VITE_PAYMENT_API_URL` in `src/services/http/http.config.ts`, default `http://127.0.0.1:7001`. The backend CORS config allows any origin in dev.

## Payment pages

Open `http://localhost:5173/pay/login`.

| Path | Page | What it does |
|---|---|---|
| `/pay/login` | PayLogin | Logs in through the payment backend, stores the pay session. |
| `/pay/orders` | PayOrders | Lists user orders, status filter, pagination, demo order create. |
| `/pay/orders/:orderId` | PayOrderDetail | Order items, latest payment, history, retry, receipt download. |
| `/pay/checkout/:orderId` | PayCheckout | Picks gateway and method, creates payment, jumps to gateway checkout. |
| `/pay/processing/:paymentId` | PayProcessing | Polls status every 2s until final. |
| `/pay/success/:paymentId` | PayResult | Success view with link to order and receipt. |
| `/pay/failed/:paymentId` | PayResult | Failed view with retry button. |
| `/pay/return` | PayResult | Gateway callback: verifies checksum and routes by real status. |
| `/pay/admin/gateways` | AdminGateways | List, edit, create gateways. Admin only. |
| `/pay/admin/apps` | AdminApps | App versions (min and latest). Admin only. |
| `/pay/admin/payments` | AdminPayments | Filter payments, full detail with webhooks and activity. Admin only. |
| `/pay/admin/activity` | AdminActivity | User activity and audit logs. Admin only. |

All `/pay/*` routes are registered with role `public` in `src/routes/routes.config.ts`. Each page guards itself through `usePaySession` in `src/components/pages/payment/payShared.ts`: no session goes to `/pay/login`, and admin pages send non-admin users to `/pay/orders`.

Demo logins (password `Jaldi@123`): `user1@jaldi.test` for the shop flow, `admin@jaldi.test` for the admin pages.

## Payment code map

```
src/services/payment/       types, service calls, session storage helpers
src/services/http/          request helpers, PayApiError, app headers, device id
src/services/device/        getOrCreateDeviceId for the X-Device-Id header
src/components/pages/payment/
  payShared.ts              PayPageProps, usePaySession, money and time format
  pay.module.css            shared styles
  PayHeader.tsx             top bar with nav and logout
  Pay.../Admin...           one folder per page, index.ts exports the component
```

Every payment request sends `X-App-Code: WEB`, `X-App-Version: 1.0.0`, `X-Build-Number: 1`, `X-Platform: WEB`, `X-Device-Id`, `X-Request-Id` and the bearer token when signed in.

The `create payment` call sends an `Idempotency-Key` built from order id and a uuid, so a double click or reload does not create a second payment.

The old storefront pages (catalog, cart, checkout, orders, admin, seller) are still mock driven and untouched. Only `/pay/*` talks to the payment backend.
