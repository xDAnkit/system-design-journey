import type { ComponentType } from "react";
import { Customers as AdminCustomers } from "@/components/pages/admin/Customers";
import { Dashboard as AdminDashboard } from "@/components/pages/admin/Dashboard";
import { Orders as AdminOrders } from "@/components/pages/admin/Orders";
import { Products as AdminProducts } from "@/components/pages/admin/Products";
import { Cart } from "@/components/pages/customer/Cart";
import { ProductDetails } from "@/components/pages/customer/Catalog/ProductDetails";
import { ProductList } from "@/components/pages/customer/Catalog/ProductList";
import { Checkout } from "@/components/pages/customer/Checkout";
import { Dashboard as CustomerDashboard } from "@/components/pages/customer/Dashboard";
import { OrderDetails } from "@/components/pages/customer/Orders/OrderDetails";
import { OrderList } from "@/components/pages/customer/Orders/OrderList";
import { Profile } from "@/components/pages/customer/account/Profile";
import { ResetPassword } from "@/components/pages/customer/account/ResetPassword";
import { Signin } from "@/components/pages/customer/account/Signin";
import { Signup } from "@/components/pages/customer/account/Signup";
import { VerifyOtp } from "@/components/pages/customer/account/VerifyOtp";
import { Home } from "@/components/pages/public/Home";
import { Dashboard as SellerDashboard } from "@/components/pages/seller/Dashboard";
import { Products as SellerProducts } from "@/components/pages/seller/Products";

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
 * One row per page. Every page is imported eagerly.
 * Role guards wrap these routes through AppRouter.
 */
export const appRoutes: AppRoute[] = [
  {
    path: "/",
    role: "public",
    title: "Online delivery in 10 minutes",
    element: Home,
  },
  { path: "/signin", role: "public", title: "Sign in", element: Signin },
  { path: "/signup", role: "public", title: "Create account", element: Signup },
  {
    path: "/forgot-password",
    role: "public",
    title: "Forgot password",
    element: ResetPassword,
  },
  {
    path: "/verify-otp",
    role: "public",
    title: "Verify OTP",
    element: VerifyOtp,
  },
  {
    path: "/reset-password",
    role: "public",
    title: "Reset password",
    element: ResetPassword,
  },
  {
    path: "/catalog",
    role: "public",
    title: "Shop all products",
    element: ProductList,
  },
  {
    path: "/product/:productId",
    role: "public",
    title: "Product details",
    element: ProductDetails,
  },
  { path: "/cart", role: "public", title: "Your cart", element: Cart },
  {
    path: "/account/profile",
    role: "customer",
    title: "My profile",
    element: Profile,
  },
  {
    path: "/dashboard",
    role: "customer",
    title: "My dashboard",
    element: CustomerDashboard,
  },
  { path: "/checkout", role: "customer", title: "Checkout", element: Checkout },
  { path: "/orders", role: "customer", title: "My orders", element: OrderList },
  {
    path: "/orders/:orderId",
    role: "customer",
    title: "Order details",
    element: OrderDetails,
  },
  {
    path: "/admin",
    role: "admin",
    title: "Admin dashboard",
    element: AdminDashboard,
  },
  {
    path: "/admin/products",
    role: "admin",
    title: "Admin products",
    element: AdminProducts,
  },
  {
    path: "/admin/orders",
    role: "admin",
    title: "Admin orders",
    element: AdminOrders,
  },
  {
    path: "/admin/customers",
    role: "admin",
    title: "Admin customers",
    element: AdminCustomers,
  },
  {
    path: "/seller",
    role: "seller",
    title: "Seller dashboard",
    element: SellerDashboard,
  },
  {
    path: "/seller/products",
    role: "seller",
    title: "Seller products",
    element: SellerProducts,
  },
];
