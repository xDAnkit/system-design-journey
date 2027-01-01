# Jaldi Payment Backend

Source of truth for the Season 1 payment demo. Fastify 5 + PostgreSQL 18 + Redis, written in TypeScript.

Port: `7001`

## Quick start

Run from this folder.

| Step | Command | What it does |
|---|---|---|
| 1 | `pnpm install` | Installs dependencies. |
| 2 | `pnpm migrate` | Creates tables and indexes from `src/database/migrations`. Safe to re-run. |
| 3 | `pnpm seed` | Inserts demo users, apps, gateways and orders. Safe to re-run. |
| 4 | `pnpm dev` | Starts the API on `http://127.0.0.1:7001` with jobs running. |

Reset demo data: `pnpm seed:reset` drops the schema and seeds again. It deletes all rows in the local database.

## Scripts

| Script | Purpose |
|---|---|
| `pnpm dev` / `pnpm start` | Start the API server. |
| `pnpm build` | Bundle with tsup. |
| `pnpm migrate` | Apply pending SQL migrations. |
| `pnpm seed` | Idempotent seed. |
| `pnpm seed:reset` | Drop schema and seed again. |
| `pnpm test` | Run the 4 test files (14 mandatory cases). |
| `pnpm typecheck` | `tsc --noEmit`. |

## Environment

Values come from `process.env` with local defaults, so no `.env` file is required. The server does not load `.env` on its own. Export variables in the shell or use pm2 env to override.

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `7001` | API port. |
| `DATABASE_URL` | `postgres://127.0.0.1:5432/jaldi_payment` | Postgres connection string. |
| `REDIS_URL` | `redis://127.0.0.1:6379` | Redis connection string. |
| `JWT_ACCESS_SECRET` | dev value | Access token secret. |
| `JWT_REFRESH_SECRET` | dev value | Refresh token secret. |
| `ACCESS_TOKEN_TTL_SEC` | `900` | Access token life. |
| `REFRESH_TOKEN_TTL_SEC` | `604800` | Refresh token life. |
| `SESSION_TTL_SEC` | `900` | Redis session cache life. |
| `ENCRYPTION_KEY` | dev value | Key for encrypted gateway config fields. |
| `JOBS_ENABLED` | `true` | Set `false` to skip background jobs (tests do this). |
| `INQUIRY_BASE_MS` | `5000` | Base delay for the inquiry backoff. |
| `INQUIRY_MAX_ATTEMPTS` | `6` | Inquiry tries before manual reconciliation. |
| `WEBHOOK_RATE_LIMIT` | `60` | Webhooks per minute per gateway. |

Tests read `.env.test` through `src/bootstrap/env.ts` and use database `jaldi_payment_test`, Redis db 1.

## Demo data

Seeded password for every account: `Jaldi@123`

| Email | Role |
|---|---|
| `admin@jaldi.test` | ADMIN |
| `user1@jaldi.test` | USER |
| `user2@jaldi.test` | USER |

| Orders | State |
|---|---|
| `101, 102, 104` | PENDING, user1 |
| `103, 105` | PENDING, user2 |
| `106, 107` | PAID |

Gateways: `RAZORPAY`, `PHONEPE`, `PAYTM`. Apps: `ANDROID_APP`, `IOS_APP`, `WEB`.

## Folder map

```
src/
  server.ts                  entry: app, redis, listen, jobs, shutdown
  app.ts                     plugins, app context check, error handler, routes
  config/env.ts              env values and defaults
  database/
    pool.ts                  pg pool, BIGINT parsed as number
    migrate.ts               migration runner (schema_migrations)
    migrations/              001_init.sql, 002_webhook_processed_unique.sql
    seeds/seed.ts            idempotent seed
  modules/
    auth/                    login, refresh, logout, me
    orders/                  orders, history, receipt
    payments/                create, status, retry, verify-return, admin list/detail
    payment-gateways/        active list, admin CRUD
    apps/                    admin apps, version checks
    webhooks/                HMAC verify, dedupe, state transition
    refunds/                 admin refunds and status
    reconciliation/          inquiry backoff and manual logs
    notifications/           SMS/email stub records
    activity-logs/           user activity
    audit-logs/              admin audit trail
    admin-reports/           by app, gateway, version
  gateway-client/            HTTP calls to the mock gateway
  jobs/jobs.ts               expiry and inquiry ticks
  common/                    errors, response envelope, auth middleware, redis helpers
  tests/                     flow, race, security, money
```

## API

Every response uses `{ success, data, meta? }` or `{ success: false, error: { code, message } }`.

Every request must send `X-App-Code`, `X-App-Version`, `X-Build-Number`, `X-Platform`. `WEB` is seeded at version `1.0.0`.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/auth/login` | none | Login, returns access and refresh tokens. |
| POST | `/auth/refresh` | none | New access token from refresh token. |
| POST | `/auth/logout` | bearer | Revoke session. |
| GET | `/auth/me` | bearer | Current user. |
| GET | `/orders` | bearer | User orders, paginated. |
| POST | `/orders` | bearer | Create order. |
| GET | `/orders/:id` | bearer | Order detail with latest payment. |
| GET | `/orders/:id/history` | bearer | Payments and status history. |
| GET | `/orders/:id/receipt` | bearer | HTML receipt for paid orders. |
| GET | `/payment-gateways/active` | none | Active gateways, cached in Redis. |
| POST | `/payments/create` | bearer | Create payment, needs `Idempotency-Key`. |
| GET | `/payments/:id/status` | bearer | Payment status, 3s Redis cache. |
| POST | `/payments/:id/retry` | bearer | Retry a failed, cancelled or expired payment. |
| POST | `/payments/verify-return` | none | Check return checksum and confirm status. |
| GET | `/admin/payments` | admin | Filter and paginate payments. |
| GET | `/admin/payments/:id` | admin | Payment with attempts, history, webhooks, activity. |
| GET/POST | `/admin/gateways` | admin | List and create gateways. |
| PATCH | `/admin/gateways/:id` | admin | Update gateway. |
| GET/POST | `/admin/apps` | admin | List and create apps. |
| PATCH | `/admin/apps/:id` | admin | Update app versions. |
| POST | `/refunds` | admin | Create refund. |
| GET | `/refunds/:id` | bearer | Refund status. |
| GET | `/admin/activity-logs` | admin | User activity search. |
| GET | `/admin/audit-logs` | admin | Admin audit search. |
| GET | `/admin/reports/by-app` | admin | Totals per app. |
| GET | `/admin/reports/by-gateway` | admin | Totals per gateway. |
| GET | `/admin/reports/by-version` | admin | Totals per app version. |
| POST | `/webhooks/:gateway_code` | signature | Signed gateway webhook. |
| POST | `/webhooks/legacy/:gateway_code` | signature | Legacy webhook, returns 410 when disabled. |

## Webhook pipeline

Order of checks: gateway lookup, legacy switch (410), IP allowlist (403), rate limit (429), HMAC signature (401), payload schema (400), Redis dedupe, database transaction with row lock, amount check, state transition.

`payment.failed` never finalizes a payment. The payment stays `PENDING` with failure code `BANK_SAYS_FAILED` and goes to the inquiry job, because the bank can still flip the result.

`webhook_events` has a partial unique index on `(gateway_id, gateway_payment_id, event_type) WHERE status = 'PROCESSED'`, so rejected attempts stay as audit rows without blocking a later valid webhook.

## Redis usage

Key prefix is `jaldi:`.

| Key | Purpose |
|---|---|
| `gateways:active` | Active gateway list cache. |
| `idem:*` | Idempotency response cache. |
| `lock:order:*`, `lock:inquiry:*` | Short locks for transitions. |
| `sess:{jti}` | Session cache for token checks. |
| `wh:seen:*` | Fast webhook duplicate check. |
| `pay:status:*` | 3 second payment status cache. |
| rate limit keys | Per gateway webhook limit. |

## Jobs

Started when `JOBS_ENABLED` is not `false`.

| Job | What it does |
|---|---|
| Expiry tick | Expires `INITIATED` and `PENDING` payments past their deadline, in batches. |
| Inquiry tick | Asks the gateway for the real status with exponential backoff, then parks the payment for manual reconciliation after max attempts. |

## Tests

`pnpm test` runs the 14 mandatory cases across `flow`, `race`, `security` and `money`. It spawns the mock gateway on an ephemeral port and uses the real Postgres test database.

See `TEST_REPORT.md` for the case table and the bug fixes found by the tests.

## Legacy files

Files under `src/bootstrap/`, `src/features/`, `src/docs/`, `src/seed/`, `src/shared/` and the `scripts/mongo*` files come from the earlier MongoDB scaffold. The payment backend does not import them.
