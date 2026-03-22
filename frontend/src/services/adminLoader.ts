import { redirect } from "react-router-dom";
import { store } from "@/store";
import { authApi } from "@/services/authApi";

export async function adminLoader() {
  const token = localStorage.getItem("accessToken")

  if (!token) {
    throw redirect("/login");
  }

  try {
    const user = await store.dispatch(authApi.endpoints.getProfile.initiate()).unwrap();

    if (user.role !== "ADMIN") {
      throw redirect("/dashboard");
    }

    return user;
  } catch (error) {
    if (error instanceof Response && error.status === 302) {
      throw error;
    }
    localStorage.clear();
    throw redirect("/login");
  }
}
