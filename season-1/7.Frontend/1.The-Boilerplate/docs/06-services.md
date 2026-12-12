# Service registry

Pages never call http or socket. They call `X.Services.ts` or a domain service.

| Folder | Entry | Status |
| --- | --- | --- |
| auth | getSession | stub |
| user | getProfile | stub |
| product | listProducts | stub |
| search | listSuggestions | stub |
| cart | listCartLines | stub |
| order | listOrders | stub |
| payment | listPaymentMethods | stub |
| coupon | listCoupons | stub |
| review | listReviews | stub |
| address | listAddresses | stub |
| wishlist | listWishlist | stub |
| upload | uploadFile | stub |
| pdf | buildInvoice | stub |
| notifications | listToasts | stub |
| i18n | getLocale | stub |
| device | getDeviceInfo | stub |
| rbac | listPermissions | stub |
| analytics | listEvents | stub |
| logger | listLogs | stub |
| http | request | ready |
| socket | getSocketStatus | stub |
| storage | readStorage, writeStorage | ready |
| session | readSession, clearSession | stub |

`services/http` is the only module that calls fetch.
`services/storage` is the only module that touches localStorage.
