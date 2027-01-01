# Component registry

Every component is one row. A new folder without a row fails review.

## Layers

| Layer     | Name             | Purpose                                   | Status |
| --------- | ---------------- | ----------------------------------------- | ------ |
| atoms     | Icon             | renders one svg from the icon set         | styled |
| atoms     | Text             | typography scale wrapper                  | styled |
| atoms     | Heading          | section level heading                     | styled |
| atoms     | Button           | single click action                       | styled |
| atoms     | Badge            | small status label                        | styled |
| atoms     | Chip             | removable filter value                    | styled |
| atoms     | Avatar           | user or brand image with fallback         | styled |
| atoms     | Image            | image with ratio, lazy load, device tiers | styled |
| atoms     | Spinner          | loading indicator                         | styled |
| atoms     | Divider          | horizontal or vertical separator          | styled |
| atoms     | ProgressBar      | linear progress value                     | styled |
| atoms     | Skeleton         | shimmer block for loading state           | styled |
| atoms     | Link             | internal or external navigation           | styled |
| atoms     | Tooltip          | short hint on hover or focus              | styled |
| molecules | ButtonGroup      | row of related actions                    | styled |
| molecules | Input            | single line text field                    | styled |
| molecules | Textarea         | multi line text field                     | styled |
| molecules | Select           | one value from a list                     | styled |
| molecules | Checkbox         | boolean toggle in a form                  | styled |
| molecules | RadioGroup       | one value from a few options              | styled |
| molecules | Switch           | on off setting                            | styled |
| molecules | FormField        | label, control, error and hint            | styled |
| molecules | SearchBox        | input with search action                  | styled |
| molecules | PriceTag         | price with discount and currency          | styled |
| molecules | Rating           | star score display                        | styled |
| molecules | QuantityStepper  | plus minus quantity control               | styled |
| molecules | Breadcrumb       | path back to parent pages                 | styled |
| molecules | TabBar           | switch between local views                | styled |
| molecules | Pagination       | page navigation control                   | styled |
| molecules | Menu             | list of navigation entries                | styled |
| molecules | Dropdown         | menu opened from a trigger                | styled |
| molecules | Toast            | short lived feedback message              | styled |
| molecules | Alert            | inline message with a tone                | styled |
| molecules | Accordion        | collapsible content section               | styled |
| molecules | Carousel         | horizontally paged content                | styled |
| molecules | FilePicker       | choose a file from the device             | styled |
| molecules | DatePicker       | pick one calendar date                    | styled |
| molecules | ColorSwatch      | pick one product colour                   | styled |
| organisms | Header           | top bar with brand, search and account    | styled |
| organisms | Footer           | links, policies and contact               | styled |
| organisms | Sidebar          | section navigation for admin and seller   | styled |
| organisms | SearchBar        | global search with suggestions            | styled |
| organisms | AutoComplete     | suggestion list for a text query          | styled |
| organisms | PageNavLinks     | page level navigation links               | styled |
| organisms | HeroBanner       | first screen promotion slider             | styled |
| organisms | ProductCard      | one product in a grid                     | styled |
| organisms | ProductGrid      | responsive grid of product cards          | styled |
| organisms | ProductGallery   | image gallery for one product             | styled |
| organisms | ProductSummary   | title, price, rating and buy action       | styled |
| organisms | CartLineItem     | one editable line in the cart             | styled |
| organisms | CartSummary      | totals, tax and checkout action           | styled |
| organisms | CheckoutAddress  | pick or add a delivery address            | styled |
| organisms | CheckoutPayment  | pick a payment method                     | styled |
| organisms | OrderCard        | one order in a list                       | styled |
| organisms | OrderTracker     | status steps for one order                | styled |
| organisms | OrderSupport     | raise or track a support request          | styled |
| organisms | FilterPanel      | filters for a product list                | styled |
| organisms | SortBar          | sort order for a product list             | styled |
| organisms | ImagePreview     | zoom view for an image                    | styled |
| organisms | Dialog           | modal confirmation or form                | styled |
| organisms | LocationPicker   | modal to pick a delivery location         | styled |
| organisms | NotificationBell | bell with unread count                    | styled |
| organisms | UserMenu         | account menu for the current user         | styled |
| organisms | AuthForm         | shared sign in and sign up form           | styled |
| organisms | AddressForm      | delivery address form in a dialog         | styled |
| organisms | DataTable        | table with sort and paging                | styled |
| organisms | StatsCard        | one metric with trend                     | styled |
| organisms | KpiRow           | row of stats cards                        | styled |
| organisms | EmptyStateBlock  | empty result with next action             | styled |
| templates | MainLayout       | public and customer shell                 | styled |
| templates | AuthLayout       | centered shell for account pages          | styled |
| templates | AdminLayout      | shell with sidebar for admin              | styled |
| templates | Modal            | overlay with one focused task             | styled |
| templates | Drawer           | side sheet for filters and menus          | styled |
| templates | Shimmer          | loading placeholder for a block           | styled |
| templates | ErrorView        | page level error state                    | styled |
| templates | EmptyState       | page level empty state                    | styled |
| templates | ConfirmDialog    | yes no dialog with a message              | styled |
| templates | ErrorBoundary    | catches render errors                     | styled |
| templates | LazyVisible      | loads a section module near the viewport  | styled |

## Pages

| Layer | Name           | Path                            | Layout      | Data  | Status |
| ----- | -------------- | ------------------------------- | ----------- | ----- | ------ |
| pages | Home           | public/Home                     | MainLayout  | mock  | built  |
| pages | ProductList    | customer/Catalog/ProductList    | MainLayout  | mock  | built  |
| pages | ProductDetails | customer/Catalog/ProductDetails | MainLayout  | mock  | built  |
| pages | Cart           | customer/Cart                   | MainLayout  | state | built  |
| pages | Checkout       | customer/Checkout               | MainLayout  | state | built  |
| pages | Signin         | customer/account/Signin         | AuthLayout  | state | built  |
| pages | Signup         | customer/account/Signup         | AuthLayout  | state | built  |
| pages | ResetPassword  | customer/account/ResetPassword  | AuthLayout  | state | built  |
| pages | VerifyOtp      | customer/account/VerifyOtp      | AuthLayout  | state | built  |
| pages | Profile        | customer/account/Profile        | MainLayout  | state | built  |
| pages | Dashboard      | customer/Dashboard              | MainLayout  | state | built  |
| pages | OrderList      | customer/Orders/OrderList       | MainLayout  | state | built  |
| pages | OrderDetails   | customer/Orders/OrderDetails    | MainLayout  | state | built  |
| pages | Dashboard      | admin/Dashboard                 | AdminLayout | mock  | built  |
| pages | Products       | admin/Products                  | AdminLayout | mock  | built  |
| pages | Orders         | admin/Orders                    | AdminLayout | state | built  |
| pages | Customers      | admin/Customers                 | AdminLayout | state | built  |
| pages | Dashboard      | seller/Dashboard                | AdminLayout | state | built  |
| pages | Products       | seller/Products                 | AdminLayout | mock  | built  |

Every page row above composes organisms and services. See `docs/11-roadmap.md`.
