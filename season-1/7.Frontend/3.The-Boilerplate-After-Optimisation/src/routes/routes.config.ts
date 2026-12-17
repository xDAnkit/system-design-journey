import { lazy, type ComponentType } from "react";

export type RouteRole = "public" | "customer" | "admin" | "seller";

export type PageNavigate = (href: string) => void;

export interface PageProps {
  onNavigate: PageNavigate;
  search?: string;
  params?: Record<string, string | undefined>;
  redirectTo?: string | null;
}

export type RouteElement = ComponentType<PageProps>;

export interface AppRoute {
  path: string;
  role: RouteRole;
  title: string;
  element: RouteElement;
}

const ResetPasswordPage = lazy(() =>
  import("@/components/pages/customer/account/ResetPassword").then(
    (module) => ({
      default: module.ResetPassword,
    }),
  ),
);

/**
 * One row per page. Every page is loaded lazily, so each route ships
 * in its own chunk and downloads only when that route opens.
 * Role guards wrap these routes through AppRouter.
 */
export const appRoutes: AppRoute[] = [
  {
    path: "/",
    role: "public",
    title: "Online delivery in 10 minutes",
    element: lazy(() =>
      import("@/components/pages/public/Home").then((module) => ({
        default: module.Home,
      })),
    ),
  },
  {
    path: "/signin",
    role: "public",
    title: "Sign in",
    element: lazy(() =>
      import("@/components/pages/customer/account/Signin").then((module) => ({
        default: module.Signin,
      })),
    ),
  },
  {
    path: "/signup",
    role: "public",
    title: "Create account",
    element: lazy(() =>
      import("@/components/pages/customer/account/Signup").then((module) => ({
        default: module.Signup,
      })),
    ),
  },
  {
    path: "/forgot-password",
    role: "public",
    title: "Forgot password",
    element: ResetPasswordPage,
  },
  {
    path: "/verify-otp",
    role: "public",
    title: "Verify OTP",
    element: lazy(() =>
      import("@/components/pages/customer/account/VerifyOtp").then(
        (module) => ({
          default: module.VerifyOtp,
        }),
      ),
    ),
  },
  {
    path: "/reset-password",
    role: "public",
    title: "Reset password",
    element: ResetPasswordPage,
  },
  {
    path: "/catalog",
    role: "public",
    title: "Shop all products",
    element: lazy(() =>
      import("@/components/pages/customer/Catalog/ProductList").then(
        (module) => ({
          default: module.ProductList,
        }),
      ),
    ),
  },
  {
    path: "/product/:productId",
    role: "public",
    title: "Product details",
    element: lazy(() =>
      import("@/components/pages/customer/Catalog/ProductDetails").then(
        (module) => ({
          default: module.ProductDetails,
        }),
      ),
    ),
  },
  {
    path: "/cart",
    role: "public",
    title: "Your cart",
    element: lazy(() =>
      import("@/components/pages/customer/Cart").then((module) => ({
        default: module.Cart,
      })),
    ),
  },
  {
    path: "/account/profile",
    role: "customer",
    title: "My profile",
    element: lazy(() =>
      import("@/components/pages/customer/account/Profile").then((module) => ({
        default: module.Profile,
      })),
    ),
  },
  {
    path: "/dashboard",
    role: "customer",
    title: "My dashboard",
    element: lazy(() =>
      import("@/components/pages/customer/Dashboard").then((module) => ({
        default: module.Dashboard,
      })),
    ),
  },
  {
    path: "/checkout",
    role: "customer",
    title: "Checkout",
    element: lazy(() =>
      import("@/components/pages/customer/Checkout").then((module) => ({
        default: module.Checkout,
      })),
    ),
  },
  {
    path: "/orders",
    role: "customer",
    title: "My orders",
    element: lazy(() =>
      import("@/components/pages/customer/Orders/OrderList").then((module) => ({
        default: module.OrderList,
      })),
    ),
  },
  {
    path: "/orders/:orderId",
    role: "customer",
    title: "Order details",
    element: lazy(() =>
      import("@/components/pages/customer/Orders/OrderDetails").then(
        (module) => ({
          default: module.OrderDetails,
        }),
      ),
    ),
  },
  {
    path: "/admin",
    role: "admin",
    title: "Admin dashboard",
    element: lazy(() =>
      import("@/components/pages/admin/Dashboard").then((module) => ({
        default: module.Dashboard,
      })),
    ),
  },
  {
    path: "/admin/products",
    role: "admin",
    title: "Admin products",
    element: lazy(() =>
      import("@/components/pages/admin/Products").then((module) => ({
        default: module.Products,
      })),
    ),
  },
  {
    path: "/admin/orders",
    role: "admin",
    title: "Admin orders",
    element: lazy(() =>
      import("@/components/pages/admin/Orders").then((module) => ({
        default: module.Orders,
      })),
    ),
  },
  {
    path: "/admin/customers",
    role: "admin",
    title: "Admin customers",
    element: lazy(() =>
      import("@/components/pages/admin/Customers").then((module) => ({
        default: module.Customers,
      })),
    ),
  },
  {
    path: "/seller",
    role: "seller",
    title: "Seller dashboard",
    element: lazy(() =>
      import("@/components/pages/seller/Dashboard").then((module) => ({
        default: module.Dashboard,
      })),
    ),
  },
  {
    path: "/seller/products",
    role: "seller",
    title: "Seller products",
    element: lazy(() =>
      import("@/components/pages/seller/Products").then((module) => ({
        default: module.Products,
      })),
    ),
  },
];
