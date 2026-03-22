import type { RouteObject } from "react-router";
import { lazy } from "react";
import { authLoader } from "@/services/authLoader";
import AuthLayout from "@/layouts/authLayout";
import AdminLayout from "@/layouts/adminLayout";
import { adminLoader } from "@/services/adminLoader";
import AdminProtectedRoute from "./AdminProtectedRoute";
import UserProtectedRoute from "./UserProtectedRoute";

const AdminPage = lazy(() => import("@/pages/admin"));
const DashboardPage = lazy(() => import("@/pages/dashboard"));
const ProfilePage = lazy(() => import("@/pages/profile"));
const ErrorBoundaryPage = lazy(() => import("@/pages/error-boundary"));
const DrivePage = lazy(() => import("@/pages/drive-page").then(m => ({ default: m.DrivePage })));
const SharedWithMePage = lazy(() => import("@/pages/shared-with-me-page"));
const AdminDashboardPage = lazy(() => import("@/pages/admin-dashboard-page"));
const SearchPage = lazy(() => import("@/pages/search-page").then(m => ({ default: m.SearchPage })));
const TrashPage = lazy(() => import("../pages/trash-page").then(m => ({ default: m.TrashPage })));
const StarredPage = lazy(() => import("@/pages/starred-page").then(m => ({ default: m.StarredPage })));
const RecentPage = lazy(() => import("@/pages/recent-page").then(m => ({ default: m.RecentPage })));
const AdminRecentPage = lazy(() => import("@/pages/admin-recent-page"));

const protectedRoutes: RouteObject[] = [
  // ─────────────────────────────────────────────────────────────
  // USER layout – all paths accessible only by regular (non-admin) users.
  // UserProtectedRoute redirects admins to /admin/overview.
  // ─────────────────────────────────────────────────────────────
  {
    loader: authLoader,
    element: <AuthLayout />,
    errorElement: <ErrorBoundaryPage />,
    children: [
      {
        path: "/dashboard",
        element: (
          <UserProtectedRoute>
            <DashboardPage />
          </UserProtectedRoute>
        ),
      },
      {
        path: "/profile/user",
        element: (
          <UserProtectedRoute>
            <ProfilePage />
          </UserProtectedRoute>
        ),
      },
      {
        path: "/drive",
        element: (
          <UserProtectedRoute>
            <DrivePage />
          </UserProtectedRoute>
        ),
      },
      {
        path: "/drive/:folderId",
        element: (
          <UserProtectedRoute>
            <DrivePage />
          </UserProtectedRoute>
        ),
      },
      {
        path: "/shared-with-me",
        element: (
          <UserProtectedRoute>
            <SharedWithMePage />
          </UserProtectedRoute>
        ),
      },
      {
        path: "/search",
        element: (
          <UserProtectedRoute>
            <SearchPage />
          </UserProtectedRoute>
        ),
      },
      {
        path: "/trash",
        element: (
          <UserProtectedRoute>
            <TrashPage />
          </UserProtectedRoute>
        ),
      },
      {
        path: "/starred",
        element: (
          <UserProtectedRoute>
            <StarredPage />
          </UserProtectedRoute>
        ),
      },
      {
        path: "/recent",
        element: (
          <UserProtectedRoute>
            <RecentPage />
          </UserProtectedRoute>
        ),
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // ADMIN layout – all paths under /admin/** accessible only by admins.
  // AdminProtectedRoute redirects non-admins to /dashboard.
  // ─────────────────────────────────────────────────────────────
  {
    loader: adminLoader,
    element: <AdminLayout />,
    errorElement: <ErrorBoundaryPage />,
    children: [
      {
        path: "/admin",
        element: <AdminPage />,
      },
      {
        path: "/admin/dashboard",
        element: (
          <AdminProtectedRoute>
            <AdminDashboardPage />
          </AdminProtectedRoute>
        ),
      },
      {
        path: "/admin/dashboard/:folderId",
        element: (
          <AdminProtectedRoute>
            <AdminDashboardPage />
          </AdminProtectedRoute>
        ),
      },
      {
        path: "/admin/search",
        element: (
          <AdminProtectedRoute>
            <SearchPage />
          </AdminProtectedRoute>
        ),
      },
      {
        path: "/admin/profile",
        element: (
          <AdminProtectedRoute>
            <ProfilePage />
          </AdminProtectedRoute>
        ),
      },
      {
        path: "/admin/overview",
        element: (
          <AdminProtectedRoute>
            <DashboardPage />
          </AdminProtectedRoute>
        ),
      },
      {
        path: "/admin/drive",
        element: (
          <AdminProtectedRoute>
            <DrivePage />
          </AdminProtectedRoute>
        ),
      },
      {
        path: "/admin/drive/:folderId",
        element: (
          <AdminProtectedRoute>
            <DrivePage />
          </AdminProtectedRoute>
        ),
      },
      {
        path: "/admin/shared-with-me",
        element: (
          <AdminProtectedRoute>
            <SharedWithMePage />
          </AdminProtectedRoute>
        ),
      },
      {
        path: "/admin/starred",
        element: (
          <AdminProtectedRoute>
            <StarredPage />
          </AdminProtectedRoute>
        ),
      },
      {
        path: "/admin/recent",
        element: (
          <AdminProtectedRoute>
            <AdminRecentPage />
          </AdminProtectedRoute>
        ),
      },
      {
        path: "/admin/trash",
        element: (
          <AdminProtectedRoute>
            <TrashPage />
          </AdminProtectedRoute>
        ),
      },
    ],
  },
];

export default protectedRoutes;
