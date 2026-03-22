import axios, { AxiosHeaders, type AxiosError } from "axios";
import {
  type ErrorResponse,
  type AxiosRequestConfigWithRetry,
  type ApiResponse,
} from "@/types/common";
import { store } from "@/store";
import { logout } from "@/store/authSlice";

const API_URL = import.meta.env.VITE_API_URL;

export const api = axios.create({
  baseURL: API_URL,
});

let isRefreshing = false;
let failedQueue: {
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}[] = [];

const processQueue = (error: unknown, token: string | null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token!);
  });
  failedQueue = [];
};

api.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem("accessToken");
  if (accessToken) {
    config.headers = new AxiosHeaders(config.headers).set(
      "Authorization",
      `Bearer ${accessToken}`,
    );
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ErrorResponse>) => {
    const originalRequest = error.config as AxiosRequestConfigWithRetry;

    if (!error.response) {
      return Promise.reject({ message: "Network error" });
    }

    if (originalRequest.url?.includes("/refresh-token")) {
      return Promise.reject(error);
    }

    if (error.response.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers = {
            ...originalRequest.headers,
            Authorization: `Bearer ${token}`,
          };
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem("refreshToken");
        if (!refreshToken) throw error;

        interface RefreshTokenResponse {
          accessToken: string;
          refreshToken: string;
        }

        const { data } = await axios.post<ApiResponse<RefreshTokenResponse>>(
          `${API_URL}/api/auth/refresh-token`,
          { refreshToken },
        );

        if (data.success) {
          localStorage.setItem("accessToken", data.data.accessToken);
          localStorage.setItem("refreshToken", data.data.refreshToken);

          processQueue(null, data.data.accessToken);

          originalRequest.headers = {
            ...originalRequest.headers,
            Authorization: `Bearer ${data.data.accessToken}`,
          };

          return api(originalRequest);
        } else {
          throw new Error(data.message);
        }
      } catch (err) {
        processQueue(err, null);

        store.dispatch(logout());

        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    // Mutate the original Axios error message so direct callers (like Auth components)
    // get the user-friendly string from the backend immediately via error.message
    if (error.response?.data?.message) {
      error.message = error.response.data.message;
    } else if (error.response?.status) {
      error.message = `Request failed with status code ${error.response.status}`;
    }

    // Reject the full error object so RTK Query (baseApi.ts) can extract 
    // the entire error.response.data payload (including error codes)
    return Promise.reject(error);
  },
);

