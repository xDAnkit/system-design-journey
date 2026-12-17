# Service registry

Pages never call http or socket. They call `X.Services.ts` or a domain service.

| Folder        | Entry                                                                                                                     | Status                                           |
| ------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| auth          | signIn, startSignup, startPasswordReset                                                                                   | ready                                            |
| user          | listUsers                                                                                                                 | ready                                            |
| product       | listProducts, listCategories, getProduct, searchProducts                                                                  | GET /api/products.json, /api/categories.json     |
| home          | getHomeContent, fetchHomeCategories, fetchHomeBestSellers, fetchHomeTrending, fetchHomeNewArrivals, fetchHomeTestimonials | GET /api/home.json plus home section JSON files  |
| site          | getSiteChrome                                                                                                             | GET /api/site.json                               |
| location      | listLocations, getDefaultLocation, saveLocation                                                                           | GET /api/locations.json                          |
| search        | listSuggestions                                                                                                           | GET /api/search-suggestions.json                 |
| api           | preloadApi                                                                                                                | loads every GET JSON once at boot                |
| lazy          | createLazyComponent                                                                                                       | dynamic import cache, so each section loads once |
| cart          | listCartLines, saveCartLines                                                                                              | ready                                            |
| order         | listOrders, placeOrder, updateOrderStatus                                                                                 | ready                                            |
| payment       | listPaymentMethods                                                                                                        | stub                                             |
| coupon        | listCoupons                                                                                                               | stub                                             |
| review        | listReviews                                                                                                               | stub                                             |
| address       | listAddresses, saveAddress                                                                                                | ready                                            |
| wishlist      | listWishlist                                                                                                              | stub                                             |
| upload        | uploadFile                                                                                                                | stub                                             |
| pdf           | buildInvoice                                                                                                              | stub                                             |
| notifications | listToasts                                                                                                                | stub                                             |
| i18n          | getLocale                                                                                                                 | stub                                             |
| device        | getDeviceInfo                                                                                                             | stub                                             |
| rbac          | listPermissions                                                                                                           | stub                                             |
| analytics     | listEvents                                                                                                                | stub                                             |
| logger        | listLogs                                                                                                                  | stub                                             |
| http          | request                                                                                                                   | ready                                            |
| socket        | getSocketStatus                                                                                                           | stub                                             |
| storage       | readStorage, writeStorage                                                                                                 | ready                                            |
| session       | readSession, clearSession                                                                                                 | stub                                             |

`services/http` is the only module that calls fetch.
`services/storage` is the only module that touches localStorage.

`services/lazy` keeps one in-memory cache. `createLazyComponent(key, importer)`
returns `cached()` and `load()`. The dashboard Layouts and the public Home
Layout wrap each `Parts/` section in `LazyVisible`, which uses `useInView` from
`react-intersection-observer` to start the dynamic import when the section
reaches the viewport. A cached section renders at once; a new one shows a
Spinner until its chunk resolves.

The GET API files live in `public/api` and are built by `pnpm generate:api`.
`preloadApi` loads the shell JSON once before the app renders. Home sections
are not preloaded: categories, best sellers, trending per category, new
arrivals and testimonials each fetch their own `/api/home-*.json` file when
their Part scrolls into view, and `services/home` caches each section request.
Image fields carry `src`, `width`, `height` and `variants` (`url`, `width`,
`tier`). The Image atom and HeroBanner pick one variant per viewport with
`<picture>`: mobile up to 640px, tablet up to 1024px, else desktop, else
compressed.
