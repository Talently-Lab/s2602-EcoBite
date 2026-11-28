import { createBrowserRouter, Navigate } from "react-router-dom";
import { lazy } from "react";
import { RouteMetadata } from "@/components/RouteMetadata";

const Home = lazy(() => import("@/pages/Home"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const Catalog = lazy(() => import("@/pages/Catalog"));
const RestaurantDetail = lazy(() => import("@/pages/RestaurantDetail"));
const Auth = lazy(() => import("@/pages/Auth"));
const ShoppingCart = lazy(() => import("@/pages/ShoppingCart"));
const Checkout = lazy(() => import('@/pages/Checkout'))
const Voucher = lazy(() => import('@/pages/Voucher'))
const Profile = lazy(() => import("@/pages/Profile"));
const RestaurantPanel = lazy(() => import("@/pages/RestaurantPanel"));
const Admin = lazy(() => import("@/pages/Admin"));
const AdminRequestDetail = lazy(() => import("@/pages/AdminRequestDetail"));

export const mainRouter = createBrowserRouter([
  {
    element: <RouteMetadata />,
    children: [
      { path: "/", element: <Navigate to="/catalog" replace /> },
      { path: "/home", element: <Home /> },
      { path: "/catalog", element: <Catalog /> },
      { path: "/catalog/:id", element: <RestaurantDetail /> },
      { path: "/auth", element: <Auth /> },
      { path: "/profile", element: <Profile /> },
      { path: "/restaurant", element: <RestaurantPanel /> },
      { path: "/admin", element: <Admin /> },
      { path: "/admin/restaurant-requests/:id", element: <AdminRequestDetail /> },
      { path: "/cart", element: <ShoppingCart /> },
      { path: "/checkout", element: <Checkout /> },
      { path: "/voucher/:id", element: <Voucher /> },
      { path: "*", element: <NotFound /> }
    ],
  },
])
