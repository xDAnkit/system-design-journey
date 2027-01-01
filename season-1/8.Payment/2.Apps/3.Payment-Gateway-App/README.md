# Payment Gateway App

Mock payment gateway for the Season 1 payment demo. Express 5, plain JavaScript, in-memory store, no database.

Port: `8001`

## Start

Run from this folder.

| Step | Command | What it does |
|---|---|---|
| 1 | `pnpm install` | Installs Express. |
| 2 | `pnpm start` | Starts the gateway on `http://127.0.0.1:8001`. |

`pnpm dev` restarts on file change.

## Environment

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `8001` | Gateway port. |
| `BASE_URL` | `http://127.0.0.1:8001` | Public base URL used in checkout links. |
| `GATEWAY_DELAY_MS` | `10000` | Delay before the webhook is sent after payment. |
| `REDIRECT_DELAY_MS` | `60000` | Delay before the browser redirect fires. |
| `LATE_SUCCESS_MS` | `2000` | Delay for the late success test case. |
| `REDIRECT_COUNTDOWN_SEC` | `5` | Countdown shown on the bank success page before redirecting to the merchant. |

Demo credentials are fixed in `src/store.js`.

| Item | Value |
|---|---|
| Merchant id | `jaldi_merchant` |
| API key | `jaldi_api_key` |
| Secret key | `jaldi_secret_key` |
| Webhook secret | `jaldi_webhook_secret` |
| OTP | `123456` |
| Card | `4111111111111111` |
| UPI ids | `jaldi@upi`, `user@okbank` |
| Banks | `HDFC`, `SBI`, `ICICI` |

## Pages

| Page | Path | What it shows |
|---|---|---|
| Admin | `/gateway/admin` | Orders list, test case buttons, last API response. |
| Checkout | `/gateway/checkout/:gatewayOrderId` | Method form (UPI, card, net banking, wallet). |
| Bank page | `/gateway/bank/:paymentId` | Bank style OTP page. Approve sends the webhook and shows the result page. |
| Bank result | shown after approve or cancel | Success page shows amount, txn id and a 5 s countdown bar to redirect to the merchant. Cancelled page offers retry and back to merchant. |

## API

| Method | Path | Purpose |
|---|---|---|
| POST | `/gateway/orders` | Create gateway order. |
| POST | `/gateway/payments/:gatewayOrderId/pay` | Start payment, returns bank page link. |
| POST | `/gateway/payments/:paymentId/bank-approve` | Bank approves. Sends the webhook and shows the success page with a 5 s redirect countdown. |
| POST | `/gateway/payments/:paymentId/bank-reject` | Bank rejects. |
| POST | `/gateway/payments/:paymentId/cancel` | User cancels. |
| GET | `/gateway/payments/:id/status` | Payment status. |
| GET | `/gateway/orders/:id/status` | Order status. |
| POST | `/gateway/refunds` | Create refund. |
| GET | `/gateway/refunds/:id` | Refund status. |
| GET | `/gateway/admin/state` | Full in-memory state for demos. |
| POST | `/gateway/admin/cases/:gatewayOrderId/:caseNo` | Run one of the 10 test cases. |
| GET | `/health` | Health check. |

## Webhook signing

Header: `x-gateway-signature`

Value: hex HMAC-SHA256 of the raw JSON body, key is the webhook secret recorded for the gateway in the backend. The body is sent exactly as signed, so the backend must verify over the raw string.

## Test cases

The admin page has buttons for 10 cases. Each case maps to one scenario in the spec: happy path, failure, cancel, retry, timeout, delayed webhook, redirect first, duplicate webhook, tampered signature and amount mismatch.

| Case | Scenario |
|---|---|
| 1 | Success, webhook sent at once. |
| 2 | Failed, webhook says insufficient funds. |
| 3 | Cancelled by user. |
| 4 | Money debited but bank says failed, status API flips to SUCCESS after `LATE_SUCCESS_MS`. |
| 5 | Success, webhook delayed by `GATEWAY_DELAY_MS`. |
| 6 | Success, no webhook, redirect only. |
| 7 | Success, webhook sent 3 times (duplicate check). |
| 8 | Success, signed with a wrong secret (tampered signature). |
| 9 | Success sent to the legacy webhook URL. |
| 10 | Success, webhook delayed by `REDIRECT_DELAY_MS`, redirect arrives first. |
