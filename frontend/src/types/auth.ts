import type { ReactElement } from "react";

export interface AuthData {
  fullName?: string;
  email: string;
  password: string;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  role: "USER" | "ADMIN" | "STAFF";
  phoneNumber?: string;
  createdAt?: string;
  lastLogin?: string;
}

export interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
}

export interface LoginFormData {
  email: string;
  password: string;
}

export interface SignupFormData {
  fullName: string;
  email: string;
  password: string;
  role?: "USER" | "ADMIN" | "STAFF";
}

export interface LoginResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface GoogleLoginResponse extends LoginResponse { }

export interface UpdateProfileData {
  fullName: string;
}

export interface ChangePasswordData {
  oldPassword: string;
  newPassword: string;
}

export interface ResetPasswordData {
  token: string;
  password: string;
}

export interface AppItem {
  id: string;
  label: string;
  icon: ReactElement;
  path: string;
}
