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
    path: "/checkout",
    role: "public",
    title: "Checkout",
    element: lazy(() =>
      import("@/components/pages/customer/Checkout").then((module) => ({
        default: module.Checkout,
      })),
    ),
  },
  {
    path: "/pay/login",
    role: "public",
    title: "Payment sign in",
    element: lazy(() =>
      import("@/components/pages/payment/PayLogin").then((module) => ({
        default: module.PayLogin,
      })),
    ),
  },
  {
    path: "/pay/orders",
    role: "public",
    title: "Payment orders",
    element: lazy(() =>
      import("@/components/pages/payment/PayOrders").then((module) => ({
        default: module.PayOrders,
      })),
    ),
  },
  {
    path: "/pay/orders/:orderId",
    role: "public",
    title: "Payment order details",
    element: lazy(() =>
      import("@/components/pages/payment/PayOrderDetail").then((module) => ({
        default: module.PayOrderDetail,
      })),
    ),
  },
  {
    path: "/pay/checkout/:orderId",
    role: "public",
    title: "Payment checkout",
    element: lazy(() =>
      import("@/components/pages/payment/PayCheckout").then((module) => ({
        default: module.PayCheckout,
      })),
    ),
  },
  {
    path: "/pay/processing/:paymentId",
    role: "public",
    title: "Payment processing",
    element: lazy(() =>
      import("@/components/pages/payment/PayProcessing").then((module) => ({
        default: module.PayProcessing,
      })),
    ),
  },
  {
    path: "/pay/success/:paymentId",
    role: "public",
    title: "Payment success",
    element: lazy(() =>
      import("@/components/pages/payment/PayResult").then((module) => ({
        default: module.PayResult,
      })),
    ),
  },
  {
    path: "/pay/failed/:paymentId",
    role: "public",
    title: "Payment failed",
    element: lazy(() =>
      import("@/components/pages/payment/PayResult").then((module) => ({
        default: module.PayResult,
      })),
    ),
  },
  {
    path: "/pay/return",
    role: "public",
    title: "Payment return",
    element: lazy(() =>
      import("@/components/pages/payment/PayResult").then((module) => ({
        default: module.PayResult,
      })),
    ),
  },
  {
    path: "/pay/admin/gateways",
    role: "public",
    title: "Admin gateways",
    element: lazy(() =>
      import("@/components/pages/payment/AdminGateways").then((module) => ({
        default: module.AdminGateways,
      })),
    ),
  },
  {
    path: "/pay/admin/apps",
    role: "public",
    title: "Admin apps",
    element: lazy(() =>
      import("@/components/pages/payment/AdminApps").then((module) => ({
        default: module.AdminApps,
      })),
    ),
  },
  {
    path: "/pay/admin/payments",
    role: "public",
    title: "Admin payments",
    element: lazy(() =>
      import("@/components/pages/payment/AdminPayments").then((module) => ({
        default: module.AdminPayments,
      })),
    ),
  },
  {
    path: "/pay/admin/activity",
    role: "public",
    title: "Admin activity",
    element: lazy(() =>
      import("@/components/pages/payment/AdminActivity").then((module) => ({
        default: module.AdminActivity,
      })),
    ),
  },
];
