# Payment System Plan

Folder: `season-1/8.Payment/2.Apps`
Status: draft plan, waiting for approval. No code written yet.

## 0. Delivery Mode (read first)

Goal: working demo fast. Function over polish. Cut every optional extra.

| Rule | Meaning |
|---|---|
| Function first | Every spec item works end to end. Polish waits. |
| Reuse, do not rebuild | Existing frontend shell, tokens, http and storage services, backend Fastify scaffold, pnpm and installed deps. |
| Least code | 3 files per backend module, 1 SQL migration file, 1 jobs file, 4 files in the gateway app. |
| No extra polish | No skeleton loaders, no animation, no deep docs, no exhaustive logging. |
| No extra features | Only the 11 pages, endpoints and 14 cases in the spec. |
| One pass | Build in order, run, fix only what fails. No rewrite of working code. |

Cuts from the first draft:

| Cut | Why |
|---|---|
| Per module unit tests | Only the 14 acceptance tests matter for the demo and the spec. |
| 7 migration files | One `001_init.sql` is enough. |
| 4 job files plus scheduler folder | One `jobs.ts`, called by `setInterval` in `server.ts`. |
| Success and Failed as two pages | One `PayResult` page, different props. |
| Separate Types, Tests, index per small component | Only pages get a folder, one shared stylesheet for the area. |
| Receipt and report Redis caches | Low value here. Keep the 6 hot keys only. |
| Doc rows and i18n keys in the `/pay` area | Plain text in payment pages. Add later only if asked. |
| Refund UI and reports UI | Backend endpoints stay, no page. |

Order: backend, gateway, 14 tests green, frontend, README.

## 1. Apps and Ports

| App | Folder | Port | Stack |
|---|---|---|---|
| Jaldi frontend | `1.Ecomm-Frontend` (existing) | 5173 | React 19, Vite, react-router (existing) |
| Jaldi backend | `2.Ecomm-Backend` (existing, rebuilt) | 7001 | Fastify 5, TypeScript, PostgreSQL 18, Redis |
| Mock payment gateway | `3.Payment-Gateway-App` (new) | 8001 | Node ESM, Express 5, in-memory store |

Infra needed: PostgreSQL 18 (installed, not running), Redis (installed, not running).

## 2. Key Decisions

| Topic | Decision |
|---|---|
| Database | PostgreSQL 18, driver `pg` with parameterized queries only. No ORM. |
| Migrations | Plain SQL files in `database/migrations`, small runner tracks `schema_migrations`. |
| Cache, lock, rate limit, dedupe | Redis. Never the only copy of money data. See section 5. |
| Money | DB stores `NUMERIC(12,2)`. Breakup math runs in integer paise. |
| Auth | bcrypt password, JWT access token (15 min), refresh token (7 days) stored hashed in `user_sessions`. Logout revokes session key in Redis and row in DB. |
| Secrets | AES-256-GCM with `ENCRYPTION_KEY` from env. Format `v1:iv:tag:cipher`. Never returned by any API. |
| Webhook | Source of truth. Raw body captured for HMAC verify. Order: IP allowlist, rate limit, signature, dedupe, amount check, apply. |
| Failed webhook | A `payment.failed` webhook is not final on its own. Payment stays `PENDING` and the status inquiry job confirms. Only then `FAILED` or `SUCCESS`. This covers case 2 and case 3. |
| Jobs | In-process scheduler. Job state lives in DB columns (`next_inquiry_at`, `inquiry_attempts`), so a restart loses nothing. Disabled in tests, tests call `runOnce()`. |
| Gateway app | Deliberately simple. No DB server. In-memory maps, optional JSON snapshot in `data/gateway.json`. |
| Tests | `node:test` + Fastify `inject`, real Postgres test DB, real gateway app started on an ephemeral port. |

### What happens to code already in `2.Apps`

| Folder | Action |
|---|---|
| `1.Ecomm-Frontend` | Keep the shell, tokens, atoms, molecules, templates and the existing mock storefront pages. Add a real, backend-driven payment area under `/pay/*`. Do not rewire the mock storefront pages. |
| `2.Ecomm-Backend` | Keep the project scaffold (pnpm, tsup, tsconfig, Fastify, zod, redis, pg deps). Replace `src/features` (Mongo: products, cart, wishlist, users) with the modules in section 4. The Mongo code stays intact in `season-1/2.vertical-vs-horizontal-scaling/servers/03-fastify`. Drop mongoose and elasticsearch deps. |
| `3.Payment-Gateway-App` | New folder. |

## 3. Folder Structure

### 3.1 `2.Ecomm-Backend`

```
2.Ecomm-Backend/
  .env.example
  package.json
  tsconfig.json
  tsup.config.ts
  README.md
  src/
    server.ts
    app.ts
    config/
      env.ts                      zod validated env
    database/
      pool.ts                     pg Pool, query helper, transaction helper
      migrate.ts                  runs pending .sql files
      migrations/
        001_init.sql              all 17 tables and indexes in one file
      seeds/
        seed.ts                   idempotent seed, supports --reset
        seed.data.ts
    common/
      middleware/
        request-id.ts
        request-logger.ts
        error-handler.ts
        auth.ts                   Bearer token, session check via Redis then DB
        admin-only.ts
        app-context.ts            X-App-Code, version, build, device, platform
      utils/
        crypto.ts                 AES-256-GCM encrypt and decrypt
        signature.ts              HMAC SHA256 sign, timing safe compare
        checksum.ts               return payload checksum
        idempotency.ts            Redis lock plus DB unique fallback
        breakup.ts                items + delivery + tax = total
        semver.ts                 version compare for app gate
        ip-lookup.ts              IP to hostname, region, city, country
        redis-cache.ts            get, set, del, invalidate helpers
        rate-limit.ts             Redis counter, in-process fallback
        gateways-cache.ts         active gateway list cache
      errors/
        app-error.ts
        error-codes.ts
      types/
        fastify.d.ts
    gateway-client/
      gateway.client.ts           create order, get status, refund, HTTP only
    modules/
      auth/                       controller, service, repository, dto, routes, test
      users/
      orders/
      apps/
      payment-gateways/
      payments/
      webhooks/
      refunds/
      notifications/
      activity-logs/
      audit-logs/
      reconciliation/
      admin-reports/
    jobs/
      jobs.ts                     inquiry, session expiry, notification retry, reconciliation
    tests/
      helpers.ts                  test DB, backend instance, gateway on ephemeral port
      flow.test.ts                cases 1, 2, 3, 4, 10
      race.test.ts                cases 5, 6, 7
      security.test.ts            cases 8, 9, 13, 14
      money.test.ts               cases 11, 12
```

Module file pattern, every module:

```
<module>/
  <module>.routes.ts            zod dto plus controller, validate and call service only
  <module>.service.ts           all business rules
  <module>.repository.ts        SQL only
  index.ts
```

### 3.2 `1.Ecomm-Frontend` additions

```
1.Ecomm-Frontend/src/
  routes/
    routes.config.ts              add payment routes
    AppRouter.tsx                 mount /pay/* with guards
  services/
    device/device.service.ts      device id once, stored via storage service
    http/http.service.ts          real headers, token, error code, request id
    payment/
      payment.types.ts
      payment.service.ts          auth, orders, checkout, status, admin calls
  components/pages/payment/
    PayLogin/
    PayOrders/
    PayOrderDetail/               breakup, history, receipt, Pay button
    PayCheckout/
    PayProcessing/                status card, auto poll, no Failed on race
    PayResult/                    success and failed in one page, mode prop
    AdminGateways/
    AdminApps/
    AdminPayments/
    AdminActivity/
    pay.module.css                one shared stylesheet for the area
```

Conventions kept from the boilerplate: one way layer imports, CSS Modules with tokens only, `fetch` only inside `services/http`, `localStorage` only inside `services/storage`. The `/pay` area is the one exception on doc rows and i18n keys (section 0).

Frontend routes:

| Route | Page |
|---|---|
| `/pay/login` | Login |
| `/pay/orders` | Orders list |
| `/pay/orders/:orderId` | Order detail, history, receipt, Pay |
| `/pay/checkout/:orderId` | Active gateways, breakup, Pay |
| `/pay/processing/:paymentId` | Processing, auto status check |
| `/pay/success/:paymentId` | Success |
| `/pay/failed/:paymentId` | Failed with retry |
| `/pay/admin/gateways` | Admin gateways |
| `/pay/admin/apps` | Admin apps |
| `/pay/admin/payments` | Admin payments |
| `/pay/admin/activity` | Admin activity |

Every backend request from the frontend sends: `Authorization`, `Idempotency-Key` on create, `X-App-Code: WEB`, `X-App-Version: 1.0.0`, `X-Build-Number: 1`, `X-Device-Id` (generated once, stored), `X-Platform: WEB`, `X-Request-Id` (uuid).

### 3.3 `3.Payment-Gateway-App`

```
3.Payment-Gateway-App/
  package.json
  .env.example
  README.md
  data/                           gitignored snapshot
  src/
    server.js                     express app, gateway APIs, admin routes, test triggers
    store.js                      merchant, orders, payments, refunds, banks, UPI, card
    pages.js                      checkout, bank, processing, result, admin html
    webhook.js                    HMAC sign, POST, retry, delay, checksum, case switches
```

## 4. Database Schema (PostgreSQL)

17 tables. 16 from the spec plus `user_sessions` for refresh token and logout.
No `products` table. Seeded orders carry product name and price in `order_items`.

### users
| Column | Type | Notes |
|---|---|---|
| id | BIGSERIAL PK | |
| name | TEXT NOT NULL | |
| email | TEXT NOT NULL UNIQUE | stored lowercase |
| phone | TEXT NOT NULL | |
| password_hash | TEXT NOT NULL | bcrypt |
| role | TEXT NOT NULL DEFAULT 'USER' | USER, ADMIN |
| last_login_ip | INET | |
| last_login_at | TIMESTAMPTZ | |
| created_at | TIMESTAMPTZ NOT NULL DEFAULT now() | |
| updated_at | TIMESTAMPTZ NOT NULL DEFAULT now() | |

### user_sessions (addition)
| Column | Type | Notes |
|---|---|---|
| id | BIGSERIAL PK | |
| user_id | BIGINT FK users | |
| jti | UUID NOT NULL UNIQUE | access token id |
| refresh_token_hash | TEXT NOT NULL | |
| ip_address | INET | |
| user_agent | TEXT | |
| expires_at | TIMESTAMPTZ NOT NULL | |
| revoked_at | TIMESTAMPTZ | |
| created_at | TIMESTAMPTZ NOT NULL DEFAULT now() | |

### apps
| Column | Type | Notes |
|---|---|---|
| id | BIGSERIAL PK | |
| code | TEXT NOT NULL UNIQUE | ANDROID_APP, IOS_APP, WEB, POS |
| name | TEXT NOT NULL | |
| platform | TEXT NOT NULL | ANDROID, IOS, WEB, POS |
| is_active | BOOLEAN NOT NULL DEFAULT true | |
| min_supported_version | TEXT NOT NULL | |
| latest_version | TEXT NOT NULL | |
| created_at, updated_at | TIMESTAMPTZ | |

### app_api_keys
| Column | Type | Notes |
|---|---|---|
| id | BIGSERIAL PK | |
| app_id | BIGINT FK apps | |
| api_key_hash | TEXT NOT NULL | |
| is_active | BOOLEAN NOT NULL DEFAULT true | |
| expires_at | TIMESTAMPTZ | |
| created_at | TIMESTAMPTZ NOT NULL DEFAULT now() | |

### payment_gateways
| Column | Type | Notes |
|---|---|---|
| id | BIGSERIAL PK | |
| code | TEXT NOT NULL UNIQUE | RAZORPAY, PHONEPE, PAYTM |
| name | TEXT NOT NULL | |
| icon_url | TEXT | |
| is_active | BOOLEAN NOT NULL DEFAULT true | |
| priority | INT NOT NULL DEFAULT 100 | lower first |
| mode | TEXT NOT NULL | SANDBOX, LIVE |
| api_base_url | TEXT NOT NULL | |
| legacy_url | TEXT | old webhook URL |
| callback_url | TEXT NOT NULL | gateway return URL |
| webhook_url | TEXT NOT NULL | |
| return_url | TEXT NOT NULL | |
| merchant_id | TEXT NOT NULL | |
| api_key_encrypted | TEXT | |
| secret_key_encrypted | TEXT | |
| webhook_secret_encrypted | TEXT | |
| allowed_ips | JSONB NOT NULL DEFAULT '[]' | |
| config | JSONB NOT NULL DEFAULT '{}' | `legacy_enabled`, timeouts |
| created_at, updated_at | TIMESTAMPTZ | |

### orders
| Column | Type | Notes |
|---|---|---|
| id | BIGSERIAL PK | |
| user_id | BIGINT FK users | |
| total_amount | NUMERIC(12,2) NOT NULL | |
| currency | CHAR(3) NOT NULL DEFAULT 'INR' | |
| status | TEXT NOT NULL | PENDING, PAID, FAILED, CANCELLED |
| created_at, updated_at | TIMESTAMPTZ | |

### order_items
| Column | Type | Notes |
|---|---|---|
| id | BIGSERIAL PK | |
| order_id | BIGINT FK orders ON DELETE CASCADE | |
| product_name | TEXT NOT NULL | |
| quantity | INT NOT NULL CHECK (quantity > 0) | |
| price | NUMERIC(12,2) NOT NULL | per unit |
| delivery_charge | NUMERIC(12,2) NOT NULL DEFAULT 0 | per line |
| tax_amount | NUMERIC(12,2) NOT NULL DEFAULT 0 | per line |

### payment_sessions
| Column | Type | Notes |
|---|---|---|
| id | BIGSERIAL PK | |
| order_id | BIGINT FK orders | |
| user_id | BIGINT FK users | |
| app_id | BIGINT FK apps | |
| app_version | TEXT NOT NULL | |
| build_number | INT NOT NULL | |
| ip_address | INET | |
| hostname, region, city, country | TEXT | backend lookup |
| device_type, browser, os, user_agent | TEXT | |
| latitude, longitude | NUMERIC(9,6) | payload metadata only |
| status | TEXT NOT NULL | ACTIVE, COMPLETED, EXPIRED |
| expires_at | TIMESTAMPTZ NOT NULL | default now + 15 min |
| created_at | TIMESTAMPTZ NOT NULL DEFAULT now() | |

### payments
| Column | Type | Notes |
|---|---|---|
| id | BIGSERIAL PK | |
| order_id | BIGINT FK orders | |
| user_id | BIGINT FK users | |
| gateway_id | BIGINT FK payment_gateways | |
| app_id | BIGINT FK apps | |
| app_version | TEXT NOT NULL | |
| build_number | INT NOT NULL | |
| amount | NUMERIC(12,2) NOT NULL | copied from order |
| currency | CHAR(3) NOT NULL | |
| payment_method | TEXT NOT NULL | UPI, CARD, NETBANKING, WALLET |
| status | TEXT NOT NULL | INITIATED, PENDING, SUCCESS, FAILED, EXPIRED, CANCELLED |
| idempotency_key | TEXT NOT NULL UNIQUE | |
| gateway_order_id | TEXT | |
| gateway_payment_id | TEXT | |
| gateway_txn_id | TEXT | addition, from webhook |
| checkout_url | TEXT | returned again on idempotent retry |
| return_url | TEXT | from payload |
| metadata | JSONB | source, campaign |
| ip_address | INET | |
| hostname, region, city, device_type | TEXT | |
| failure_code, failure_reason | TEXT | |
| next_inquiry_at | TIMESTAMPTZ | status inquiry job |
| inquiry_attempts | INT NOT NULL DEFAULT 0 | |
| created_at, updated_at | TIMESTAMPTZ | |

Partial unique indexes:
- `uq_payments_one_success_per_order` on `(order_id) WHERE status = 'SUCCESS'`
- `uq_payments_one_active_per_order` on `(order_id) WHERE status IN ('INITIATED','PENDING')`

### payment_attempts
| Column | Type | Notes |
|---|---|---|
| id | BIGSERIAL PK | |
| payment_id | BIGINT FK payments | |
| gateway_id | BIGINT FK payment_gateways | |
| app_id | BIGINT FK apps | |
| app_version | TEXT NOT NULL | |
| status | TEXT NOT NULL | INITIATED, PENDING, SUCCESS, FAILED, CANCELLED, EXPIRED |
| failure_code, failure_reason | TEXT | |
| ip_address | INET | |
| created_at | TIMESTAMPTZ NOT NULL DEFAULT now() | |

### payment_status_history
| Column | Type | Notes |
|---|---|---|
| id | BIGSERIAL PK | |
| payment_id | BIGINT FK payments | |
| old_status | TEXT | null on first |
| new_status | TEXT NOT NULL | |
| changed_by | TEXT NOT NULL | WEBHOOK, RETURN, STATUS_INQUIRY, RETRY, JOB, ADMIN |
| reason | TEXT | |
| created_at | TIMESTAMPTZ NOT NULL DEFAULT now() | |

### webhook_events
| Column | Type | Notes |
|---|---|---|
| id | BIGSERIAL PK | |
| gateway_id | BIGINT FK payment_gateways | |
| payment_id | BIGINT FK payments NULL | |
| event_type | TEXT NOT NULL | payment.success, payment.failed, payment.cancelled |
| gateway_payment_id | TEXT NOT NULL | 'UNKNOWN' when missing |
| gateway_txn_id | TEXT | |
| payload | JSONB NOT NULL | |
| signature_valid | BOOLEAN NOT NULL | |
| source_ip | INET | |
| route | TEXT NOT NULL | NEW, LEGACY |
| status | TEXT NOT NULL | PROCESSED, DUPLICATE, REJECTED, IGNORED, FAILED |
| error_code | TEXT | |
| created_at | TIMESTAMPTZ NOT NULL DEFAULT now() | |

UNIQUE `(gateway_id, gateway_payment_id, event_type)` as required by spec.

### refunds
| Column | Type | Notes |
|---|---|---|
| id | BIGSERIAL PK | |
| payment_id | BIGINT FK payments | |
| amount | NUMERIC(12,2) NOT NULL CHECK (amount > 0) | |
| status | TEXT NOT NULL | INITIATED, PENDING, SUCCESS, FAILED |
| reason | TEXT | |
| gateway_refund_id | TEXT | |
| idempotency_key | TEXT NOT NULL UNIQUE | |
| created_at, updated_at | TIMESTAMPTZ | |

Rule: refund total of PENDING and SUCCESS rows never exceeds payment amount, payment must be SUCCESS.

### notifications
| Column | Type | Notes |
|---|---|---|
| id | BIGSERIAL PK | |
| user_id | BIGINT FK users | |
| payment_id | BIGINT FK payments | |
| channel | TEXT NOT NULL | SMS, EMAIL, PUSH |
| template | TEXT NOT NULL | payment_success, payment_failed |
| recipient | TEXT NOT NULL | phone or email |
| status | TEXT NOT NULL | PENDING, SENT, FAILED |
| retry_count | INT NOT NULL DEFAULT 0 | |
| last_error | TEXT | |
| sent_at | TIMESTAMPTZ | |
| created_at, updated_at | TIMESTAMPTZ | |

### user_activity_logs
| Column | Type | Notes |
|---|---|---|
| id | BIGSERIAL PK | |
| user_id | BIGINT FK users | |
| payment_id | BIGINT FK payments NULL | |
| session_id | BIGINT FK payment_sessions NULL | |
| app_id | BIGINT FK apps NULL | |
| app_version | TEXT | |
| build_number | INT | |
| action | TEXT NOT NULL | LOGIN, PAYMENT_START, PAYMENT_SUCCESS, PAYMENT_FAILED, ORDER_VIEW, HISTORY_VIEW |
| ip_address | INET | |
| hostname, region, city, country, device_type, browser, os | TEXT | |
| latitude, longitude | NUMERIC(9,6) | |
| metadata | JSONB | |
| created_at | TIMESTAMPTZ NOT NULL DEFAULT now() | |

### audit_logs
| Column | Type | Notes |
|---|---|---|
| id | BIGSERIAL PK | |
| actor | TEXT NOT NULL | user id, ADMIN, WEBHOOK, SYSTEM |
| action | TEXT NOT NULL | |
| entity | TEXT NOT NULL | |
| entity_id | TEXT | |
| source_ip | INET | |
| old_value | JSONB | |
| new_value | JSONB | |
| created_at | TIMESTAMPTZ NOT NULL DEFAULT now() | |

### reconciliation_logs
| Column | Type | Notes |
|---|---|---|
| id | BIGSERIAL PK | |
| payment_id | BIGINT FK payments | |
| gateway_status | TEXT | |
| bank_status | TEXT | |
| match_status | TEXT NOT NULL | MATCH, MISMATCH, PENDING_MANUAL |
| checked_at | TIMESTAMPTZ NOT NULL DEFAULT now() | |
| remarks | TEXT | |

### Indexes
`user_id`, `order_id`, `payment_id`, `gateway_id`, `app_id`, `status`, `created_at`, `idempotency_key`, `gateway_payment_id` on every table that carries the column. Plus:
- `payments (next_inquiry_at) WHERE status IN ('PENDING','INITIATED')` for the job sweep
- `user_sessions (expires_at) WHERE revoked_at IS NULL` for session expiry job
- `notifications (status, retry_count) WHERE status = 'FAILED'` for the retry job
- `webhook_events (created_at)`, `audit_logs (entity, entity_id)`, `user_activity_logs (created_at)`

## 5. Redis Usage

Prefix `jaldi:`. Redis is a speed layer. Every key can be rebuilt or dropped. Postgres stays the source of truth.

| Key | Type | TTL | Used for | If Redis is down |
|---|---|---|---|---|
| `gateways:active` | string, json | 60s | checkout gateway list | read from DB |
| `gateway:{code}` | string, json | 60s | single gateway row for webhook and create | read from DB |
| `idem:{userId}:{idempotencyKey}` | string, json | 24h | return the same payment response on repeat create | unique column in DB |
| `lock:idem:{userId}:{idempotencyKey}` | string, NX | 10s | stop double submit from two tabs | DB unique catches it |
| `lock:order:{orderId}` | string, NX | 15s | one active create per order | partial unique index catches it |
| `sess:{jti}` | string, userId | access token life | fast auth check and instant logout | user_sessions table |
| `rl:webhook:{code}:{ip}` | counter | 60s | webhook rate limit, 60 per minute | in-process memory limiter |
| `rl:login:{ip}` | counter | 15m | login rate limit, 10 per 15 min | in-process memory limiter |
| `rl:create:{userId}` | counter | 60s | payment create limit, 20 per minute | in-process memory limiter |
| `wh:seen:{gatewayId}:{paymentId}:{eventType}` | string | 7d | fast duplicate webhook check | DB unique index |
| `status:{paymentId}` | string, json | 3s | absorb frontend polling bursts | read from DB |

Invalidation, all through `redis-cache.ts`:
- gateway admin write -> delete `gateways:active` and `gateway:{code}`
- payment status change -> delete `status:{paymentId}`
- logout -> delete `sess:{jti}`

Not in Redis, on purpose: payment rows, status history, webhook events, audit logs, job scheduling state. These must survive a Redis flush.

## 6. API List

Standard response: `{ success, requestId, data, meta? }`.
Standard error: `{ success: false, requestId, error: { code, message, details? } }`.
All list APIs accept `page`, `limit`, `q`, `sort`, `order` plus the filters named below.

### Auth and users
| Method | Path | Notes |
|---|---|---|
| POST | `/auth/login` | email and password, returns access, refresh, user |
| POST | `/auth/refresh` | rotation, old refresh dies |
| POST | `/auth/logout` | revokes session row and Redis key |
| GET | `/users/me` | profile from token |

### Orders
| Method | Path | Notes |
|---|---|---|
| POST | `/orders` | create order with items, server computes breakup |
| GET | `/orders` | filter status, sort created_at |
| GET | `/orders/:id` | owner only, includes items and latest payment |
| GET | `/orders/:id/history` | payment status history rows |
| GET | `/orders/:id/receipt` | HTML receipt, download |

### Payment
| Method | Path | Notes |
|---|---|---|
| GET | `/payment-gateways/active` | active, sorted by priority, cached |
| POST | `/payments/create` | `Idempotency-Key` required, payload section 5 of spec |
| GET | `/payments/:id/status` | poll endpoint, 3s cache, returns order status too |
| POST | `/payments/:id/retry` | only after FAILED, CANCELLED, EXPIRED |
| POST | `/payments/verify-return` | checksum verify, then status inquiry, display only |

### Webhook
| Method | Path | Notes |
|---|---|---|
| POST | `/webhooks/:gateway_code` | new URL |
| POST | `/webhooks/legacy/:gateway_code` | legacy URL, returns 410 when `config.legacy_enabled` is false |

### Refund
| Method | Path | Notes |
|---|---|---|
| POST | `/refunds` | `Idempotency-Key` required, admin only |
| GET | `/refunds/:id` | owner or admin |

### Admin (role ADMIN)
| Method | Path | Notes |
|---|---|---|
| GET | `/admin/payment-gateways` | secrets masked |
| POST | `/admin/payment-gateways` | encrypted at rest |
| PATCH | `/admin/payment-gateways/:id` | on/off, priority, URLs, rotate secret, legacy toggle |
| GET | `/admin/apps` | |
| POST | `/admin/apps` | |
| PATCH | `/admin/apps/:id` | min version, latest version, on/off |
| GET | `/admin/payments` | filter app, gateway, status, version, date range, search order id and payment id |
| GET | `/admin/payments/:id` | payment, attempts, history, webhook events, logs |
| GET | `/admin/activity-logs` | filter user, action, app, date |
| GET | `/admin/audit-logs` | filter entity, action, date |
| GET | `/admin/reports/by-app` | count and amount by app and version |
| GET | `/admin/reports/by-gateway` | success and failure rate by gateway |
| GET | `/admin/reports/by-version` | success and failure rate by app version |

### Error codes
`VALIDATION_FAILED`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `APP_BLOCKED`, `APP_UPDATE_REQUIRED`, `MISSING_HEADERS`, `IDEMPOTENCY_KEY_REQUIRED`, `ORDER_NOT_PAYABLE`, `ORDER_BREAKUP_MISMATCH`, `GATEWAY_UNAVAILABLE`, `GATEWAY_ERROR`, `PAYMENT_ALREADY_SUCCESS`, `PAYMENT_NOT_RETRYABLE`, `WEBHOOK_IP_BLOCKED`, `WEBHOOK_RATE_LIMITED`, `WEBHOOK_BAD_SIGNATURE`, `WEBHOOK_BAD_PAYLOAD`, `WEBHOOK_AMOUNT_MISMATCH`, `LEGACY_WEBHOOK_DISABLED`, `RETURN_CHECKSUM_INVALID`, `RETURN_AMOUNT_MISMATCH`.

### Gateway app APIs (port 8001)
| Method | Path | Notes |
|---|---|---|
| POST | `/gateway/orders` | validate merchant and breakup, return `gatewayOrderId`, `checkoutUrl` |
| GET | `/gateway/checkout/:gatewayOrderId` | checkout page |
| POST | `/gateway/payments/:gatewayOrderId/pay` | picks method, starts payment |
| POST | `/gateway/payments/:id/bank-approve` | OTP 123456 check, sends webhook, redirects |
| POST | `/gateway/payments/:id/bank-reject` | |
| POST | `/gateway/payments/:id/cancel` | |
| GET | `/gateway/payments/:id/status` | status inquiry source |
| POST | `/gateway/refunds` | |
| GET | `/gateway/refunds/:id` | |
| GET | `/gateway/admin` | control page |
| POST | `/gateway/admin/cases/:gatewayOrderId/:caseNo` | run one of the 10 test cases |

Webhook body sent by gateway (signed with `X-Gateway-Signature`):
```json
{
  "event": "payment.success",
  "gatewayOrderId": "gw_order_123",
  "paymentId": "pay_123",
  "txnId": "txn_123",
  "orderId": 501,
  "amount": 1499.00,
  "status": "SUCCESS"
}
```

## 7. Payment Flow (text diagram)

```
User                Frontend            Backend                     Postgres/Redis         Gateway App
 |                     |                    |                            |                      |
 |-- login ----------->|                    |                            |                      |
 |                     |-- POST /auth/login ->|-- verify hash ------------>| users               |
 |                     |<-- access, refresh --|-- save session ----------->| user_sessions, sess: |
 |                     |                    |                            |                      |
 |                     |-- GET /orders ----->|-- app gate, auth --------->| apps, sess:          |
 |                     |<-- order list ------|                            |                      |
 |-- open order ------>|-- GET /orders/501 ->|-- owner check ------------>| orders, items       |
 |-- Pay ------------->|-- GET gateways ---->|-- cache hit or DB -------->| jaldi:gateways:active|
 |                     |-- POST /payments/create + Idempotency-Key ------>|                      |
 |                     |                    | 1 token, 2 app gate        |                      |
 |                     |                    | 3 lock + idem cache        | Redis lock           |
 |                     |                    | 4 order owner + breakup    | orders               |
 |                     |                    | 5 gateway active           | payment_gateways     |
 |                     |                    | 6 payment_sessions + payment INITIATED + attempt   |
 |                     |                    | 7 POST /gateway/orders --------------------------->|
 |                     |                    |<-- gatewayOrderId, checkoutUrl --------------------|
 |                     |<-- checkoutUrl ----|                            |                      |
 |-- redirect to gateway -----------------> browser opens gateway checkout page                |
 |                     |                    |                            |                      |
 |-- pay UPI --------->|                    |                            |                      |
 |                     |                    |                    gateway shows bank page         |
 |-- OTP 123456 ------>|                    |                    bank approve                 |
 |                     |                    |                            |   gateway sends webhook in parallel
 |                     |                    |<== POST /webhooks/razorpay ======================|
 |                     |                    | IP allowlist -> rate limit -> signature -> dedupe |
 |                     |                    | amount match -> DB transaction update payment,    |
 |                     |                    | order PAID, history, activity, audit, notification |
 |-- redirect back --->| /pay/success/:id ->| GET /payments/:id/status -> cache miss -> DB       |
 |                     |<-- SUCCESS --------| order PAID, SMS row SENT   |                      |
```

Race rules:

```
Redirect arrives first, webhook not yet:
  status = PENDING, frontend shows Processing card, polls every 2s
  webhook arrives later, status flips to SUCCESS, frontend shows Success
  never show Failed while status is INITIATED or PENDING

Webhook says FAILED:
  do not mark final yet
  status stays PENDING, inquiry_attempts = 0, next_inquiry_at = now
  status inquiry calls gateway /gateway/payments/:id/status
    returns SUCCESS -> mark SUCCESS (money debited, bank said failed)
    returns FAILED  -> mark FAILED, retry allowed
    still PENDING   -> backoff with jitter, up to max attempts
  max attempts reached -> reconciliation_logs row PENDING_MANUAL

Webhook never arrives:
  same status inquiry job runs, starting 5s after create, backoff 5s, 15s,
  45s, 2m, 6m, 18m with jitter, max 6 attempts, then reconciliation queue

Duplicate webhook:
  Redis wh:seen hit, or DB unique conflict -> 200 OK, status DUPLICATE, no write

Fake webhook:
  signature invalid -> 401, webhook_events row REJECTED, audit_logs row, no change
```

## 8. Seed

Commands: `pnpm seed` and `pnpm seed:reset`. Both idempotent through natural keys and upserts.

| Data | Values |
|---|---|
| Users | 1 admin `admin@jaldi.test`, 2 users `user1@jaldi.test`, `user2@jaldi.test`. Password printed after seed. |
| Apps | ANDROID_APP 2.4.1, IOS_APP 2.4.0, WEB 1.0.0 |
| Gateways | RAZORPAY active, points to gateway app. PHONEPE and PAYTM seeded inactive with dummy URLs. Dummy encrypted secrets, allowed IP 127.0.0.1 and ::1. |
| Orders | 5 PENDING with items and matching breakup, 2 old PAID with SUCCESS payment and history |
| Gateway side | 1 merchant `jaldi_merchant`, secret matches backend seed, 3 banks, 2 UPI ids, 1 card, OTP 123456 |

Seed prints logins, order ids, all URLs and ports.

## 9. Tests

`pnpm test` in `2.Ecomm-Backend`. 14 cases in 4 files. Real Postgres test DB `jaldi_payment_test`, real Redis db 1, real gateway app on an ephemeral port. Time delays come from env knobs (`INQUIRY_BASE_MS`, `SESSION_TTL_SEC`, `GATEWAY_DELAY_MS`) so tests run fast without changing logic. `TEST_REPORT.md` records pass and fail per case.

## 10. Build Order

| Step | What | Who |
|---|---|---|
| 1 | Start Postgres 18 and Redis, create `jaldi_payment` and `jaldi_payment_test` | you do |
| 2 | Backend: env, pool, single migration, seed, all modules, jobs | I do |
| 3 | Gateway app: 4 files, 10 test controls | I do |
| 4 | 14 tests in 4 files, run and fix until green, `TEST_REPORT.md` | I do |
| 5 | Frontend `/pay/*` pages wired to backend, reuse existing shell | I do |
| 6 | Three READMEs and `.env.example` files | I do |

## 11. Open Items

1. Ports are fixed: frontend 5173, backend 7001, gateway 8001. Backend `PORT=7001`, gateway `PORT=8001`, gateway `api_base_url` in seed is `http://127.0.0.1:8001`.
2. Postgres 18 and Redis are installed but not running. They need to be started before step 2.
3. Existing backend source is replaced (section 2). Original Mongo code stays in topic 2.
