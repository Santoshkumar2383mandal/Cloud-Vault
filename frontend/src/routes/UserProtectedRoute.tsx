import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { type RootState } from "@/store";

type UserProtectedRouteProps = {
    children: React.ReactNode;
};

/**
 * Guards user-only routes (those under AuthLayout).
 * If an admin somehow navigates to a user-only path, they are
 * redirected to the admin dashboard. This mirrors AdminProtectedRoute
 * but in the opposite direction.
 */
const UserProtectedRoute = ({ children }: UserProtectedRouteProps) => {
    const user = useSelector((state: RootState) => state.auth.user);

    // Not logged in — authLoader handles this, but guard just in case
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Admins have their own layout under /admin/*; redirect them there
    if (user.role === "ADMIN") {
        return <Navigate to="/admin/overview" replace />;
    }

    return children;
};

export default UserProtectedRoute;
