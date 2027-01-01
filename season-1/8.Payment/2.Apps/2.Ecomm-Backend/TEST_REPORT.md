# Payment System Test Report

Run date: 2027-01-01
Command: `pnpm test` in `season-1/8.Payment/2.Apps/2.Ecomm-Backend`
Result: 14 passed, 0 failed. Duration about 10 seconds.

Environment used by the tests:

| Item | Value |
|---|---|
| Backend | Fastify app on an ephemeral port, built from the real `buildApp()` |
| Database | PostgreSQL `jaldi_payment_test`, schema dropped and migrated before each test file |
| Redis | `redis://127.0.0.1:6379/1`, flushed before each test file |
| Gateway | Real `3.Payment-Gateway-App/src/server.js` child process on an ephemeral port |
| Jobs | `JOBS_ENABLED=false`, tests call `runInquiryTick()` and `retryFailedNotifications()` directly |
| Fast timers | `INQUIRY_BASE_MS=400`, `INQUIRY_MAX_ATTEMPTS=3`, `GATEWAY_DELAY_MS=1200`, `REDIRECT_DELAY_MS=1200`, `LATE_SUCCESS_MS=800` |

## Case Results

| # | Case | File | Result | What was checked |
|---|---|---|---|---|
| 1 | Happy path | `flow.test.ts` | PASS | Create payment, gateway approve, webhook marks SUCCESS, order PAID, verify-return verified, SMS and EMAIL rows SENT |
| 2 | Failed or cancelled payment | `flow.test.ts` | PASS | Bank reject webhook keeps payment PENDING, inquiry marks FAILED, order stays PENDING, retry allowed, cancel marks CANCELLED, retry allowed again |
| 3 | Money debited, bank says FAILED | `flow.test.ts` | PASS | Failed webhook leaves payment PENDING with `BANK_SAYS_FAILED`, gateway status API returns SUCCESS, inquiry marks SUCCESS and order PAID, second create rejected with 409 `PAYMENT_ALREADY_SUCCESS` |
| 4 | Session timeout, payment done | `flow.test.ts` | PASS | Logout kills old token, re-login sees order PAID with payment history |
| 5 | Webhook vs redirect race | `race.test.ts` | PASS | Delayed webhook: polling shows PENDING or INITIATED, never FAILED, then flips to SUCCESS and order PAID |
| 6 | Status inquiry polling | `race.test.ts` | PASS | No webhook confirmed by inquiry; stuck payment backs off with future `next_inquiry_at`; after max attempts `next_inquiry_at` is NULL and `reconciliation_logs` has PENDING_MANUAL |
| 7 | Duplicate webhook | `race.test.ts` | PASS | Same webhook sent 3 times returns 200 each time, one PROCESSED `webhook_events` row, one payment row, one SUCCESS history row |
| 8 | Fake webhook attack | `security.test.ts` | PASS | Bad signature returns 401 `WEBHOOK_BAD_SIGNATURE`, status stays PENDING, REJECTED event row written, audit row written |
| 9 | Return verification | `security.test.ts` | PASS | Bad checksum 401 `RETURN_CHECKSUM_INVALID` with audit, tampered amount and order 400 `RETURN_AMOUNT_MISMATCH`, valid data accepted with verified true, webhook stays source of truth |
| 10 | Re-login and history | `flow.test.ts` | PASS | Browser closed before webhook, webhook marks PAID, later login shows PAID order, history and downloadable receipt |
| 11 | SMS notification | `money.test.ts` | PASS | Success saves SMS and EMAIL rows even when app is closed, SMS provider failure records FAILED with retry_count and last_error, retry job sends it later |
| 12 | Onboarding and redirect payload | `money.test.ts` | PASS | Admin creates gateway with AES encrypted secrets masked in API, gateway rejects bad merchant and bad breakup, backend rejects order breakup mismatch, tampered amount and user ignored, redirect URL carries all fields and 64 char checksum, verify-return passes |
| 13 | IP allowlist, rate limit, audit | `security.test.ts` | PASS | Disallowed IP blocked with 403 `WEBHOOK_IP_BLOCKED`, forced rate limit returns 429 `WEBHOOK_RATE_LIMITED`, valid webhook PROCESSED with source IP, route NEW and audit row |
| 14 | Webhook domain migration | `security.test.ts` | PASS | Legacy URL processes webhook with route LEGACY, new URL works at the same time, after `legacy_enabled=false` legacy URL returns 410 `LEGACY_WEBHOOK_DISABLED` |

## Bugs Found And Fixed During The Run

| Bug | Fix |
|---|---|
| PG BIGINT ids came back as strings, owner check failed with 403 | `pg.types.setTypeParser(20, Number)` in `src/database/pool.ts` |
| `applyTransition` set `next_inquiry_at` twice on SUCCESS | Rewrote SET builder so terminal status adds it once |
| Rejected webhook row blocked the later valid webhook through the table UNIQUE constraint | Migration `002_webhook_processed_unique.sql` makes uniqueness partial on `status = 'PROCESSED'` and `insertEvent` uses the matching `ON CONFLICT ... WHERE status = 'PROCESSED'` |
| Inquiry job lock was never released, later ticks skipped the row | Added `releaseLock(lockKey)` in `finally` in `src/jobs/jobs.ts` |
| Test read `sms.id` without selecting id | Added `id` to the notification select in `money.test.ts` |
| Test read audit `json` instead of `new_value` | Fixed column alias in `security.test.ts` |

## Reproduce

```bash
cd season-1/8.Payment/2.Apps/2.Ecomm-Backend
pnpm typecheck
pnpm test
```
