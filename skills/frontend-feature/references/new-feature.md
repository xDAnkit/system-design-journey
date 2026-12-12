# New feature, end to end

Use this when the work touches more than one layer.

## Order of edits

Always bottom to top. Stop as soon as the feature no longer needs the next layer.

```
1. types
2. mock data
3. service
4. atom
5. molecule
6. organism
7. template, only if the layout is new
8. page
9. route
10. registry and docs
```

Reason: each layer can be tested before the one above it exists.

## Worked example: coupon code box

Goal: a shopper types a code, sees valid or invalid, and the cart total updates.

| Step | Layer | Work |
|---|---|---|
| 1 | types | `Coupon`, `CouponResult` in `services/coupon/coupon.types.ts` |
| 2 | mock | `src/mocks/coupons.mock.ts` with one valid and one expired code |
| 3 | service | `validateCoupon(code)` in `coupon.service.ts` |
| 4 | atom | `Badge` reused for the discount label, no new atom |
| 5 | molecule | `CouponField`: `FormField` plus `Button` |
| 6 | organism | `CartSummary` calls `CouponField`, shows the new total |
| 7 | template | none, `CartSummary` already sits in `MainLayout` |
| 8 | page | `Cart` shows the result, state lives in `Cart.Slice.ts` |
| 9 | route | none, `/cart` exists |
| 10 | docs | row in `docs/04-components.md`, row in `docs/06-services.md` |

## Rules for this flow

- the page owns the state, the organism only renders and emits
- the service owns the request, the page owns the cache of it
- no new atom if an atom already fits
- if two pages need the same new piece, it goes to organisms, not to `Parts/`

## Before finishing

- [ ] every layer used is justified, no skipped layer
- [ ] no duplicate component, registry checked first
- [ ] mock covers the failure case too
- [ ] `docs/04`, `docs/06`, `docs/10` updated
- [ ] `pnpm check:structure` passes
