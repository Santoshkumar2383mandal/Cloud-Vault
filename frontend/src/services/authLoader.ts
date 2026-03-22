import { redirect } from "react-router-dom";
import { store } from "@/store";
import { authApi } from "@/services/authApi";

/**
 * Auth loader: validates the session token.
 * Role-based routing (user vs admin) is handled by UserProtectedRoute
 * and AdminProtectedRoute at the component level, NOT here.
 */
export const authLoader = async () => {
  const token = localStorage.getItem("accessToken");

  if (!token) {
    return redirect("/login");
  }

  try {
    const res = await store.dispatch(authApi.endpoints.getProfile.initiate()).unwrap();
    return res;
  } catch {
    localStorage.clear();
    return redirect("/login");
  }
};
