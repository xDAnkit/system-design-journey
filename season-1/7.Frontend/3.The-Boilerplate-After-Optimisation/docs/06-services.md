# Service registry

Pages never call http or socket. They call `X.Services.ts` or a domain service.

| Folder        | Entry                                     | Status |
| ------------- | ----------------------------------------- | ------ |
| auth          | signIn, startSignup, startPasswordReset   | ready  |
| user          | listUsers                                 | ready  |
| product       | listProducts, listCategories, getProduct, searchProducts | GET /api/products.json, /api/categories.json |
| home          | getHomeContent                                          | GET /api/home.json                           |
| site          | getSiteChrome                                           | GET /api/site.json                           |
| location      | listLocations, getDefaultLocation, saveLocation         | GET /api/locations.json                      |
| search        | listSuggestions                                         | GET /api/search-suggestions.json             |
| api           | preloadApi                                              | loads every GET JSON once at boot            |
| cart          | listCartLines, saveCartLines              | ready  |
| order         | listOrders, placeOrder, updateOrderStatus | ready  |
| payment       | listPaymentMethods                        | stub   |
| coupon        | listCoupons                               | stub   |
| review        | listReviews                               | stub   |
| address       | listAddresses, saveAddress                | ready  |
| wishlist      | listWishlist                              | stub   |
| upload        | uploadFile                                | stub   |
| pdf           | buildInvoice                              | stub   |
| notifications | listToasts                                | stub   |
| i18n          | getLocale                                 | stub   |
| device        | getDeviceInfo                             | stub   |
| rbac          | listPermissions                           | stub   |
| analytics     | listEvents                                | stub   |
| logger        | listLogs                                  | stub   |
| http          | request                                   | ready  |
| socket        | getSocketStatus                           | stub   |
| storage       | readStorage, writeStorage                 | ready  |
| session       | readSession, clearSession                 | stub   |

`services/http` is the only module that calls fetch.
`services/storage` is the only module that touches localStorage.

The GET API files live in `public/api` and are built by `pnpm generate:api`.
`preloadApi` loads them once before the app renders. Image fields carry
`src`, `width`, `height` and `variants` (`url`, `width`, `tier`). The Image atom
and HeroBanner pick one variant per viewport with `<picture>`: mobile up to
640px, tablet up to 1024px, else desktop, else compressed.
