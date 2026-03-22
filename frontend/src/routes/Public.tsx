import { type RouteObject } from "react-router-dom";
import { lazy } from "react";
import PublicLayout from "@/layouts/publicLayout";
import { guestLoader } from "@/services/guestLoader";

const HomePage = lazy(() => import("@/pages/home"));
const LoginPage = lazy(() => import("@/pages/login"));
const NotFoundPage = lazy(() => import("@/pages/not-found"));
const SignupPage = lazy(() => import("@/pages/signup"));
const ForgotPasswordPage = lazy(() => import("@/pages/forgot-password"));
const ResetPasswordPage = lazy(() => import("@/pages/reset-password"));
const PublicErrorPage = lazy(() => import("@/pages/public-error"));
const AboutPage = lazy(() => import("@/pages/about"));
const PublicSharePage = lazy(() => import("@/pages/public-share-page"));

const publicRoutes: RouteObject[] = [
  {
    path: "/",
    element: <PublicLayout />,
    errorElement: <PublicErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "/about", element: <AboutPage /> },
      { path: "/public/:token", element: <PublicSharePage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },

  { path: "/login", element: <LoginPage />, loader: guestLoader },
  { path: "/signup", element: <SignupPage />, loader: guestLoader },
  { path: "/forgot-password", element: <ForgotPasswordPage /> },
  { path: "/reset-password/:token", element: <ResetPasswordPage /> },
];

export default publicRoutes;
