# Service registry

Pages never call http or socket. They call `X.Services.ts` or a domain service.

| Folder        | Entry                                     | Status |
| ------------- | ----------------------------------------- | ------ |
| auth          | signIn, startSignup, startPasswordReset   | ready  |
| user          | listUsers                                 | ready  |
| product       | listProducts, getProduct, searchProducts  | ready  |
| search        | listSuggestions                           | stub   |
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
