import type { AxiosRequestConfig } from "axios";

export interface ErrorResponse {
  message: string;
}

export interface AxiosRequestConfigWithRetry extends AxiosRequestConfig {
  _retry?: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
