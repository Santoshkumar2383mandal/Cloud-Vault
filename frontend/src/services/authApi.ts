import { baseApi } from "./baseApi";
import type {
  AuthData,
  User,
  UpdateProfileData,
  ChangePasswordData,
  ResetPasswordData,
  LoginResponse,
} from "@/types/auth";
import type { ApiResponse, ErrorResponse } from "@/types/common";

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, AuthData>({
      query: (data) => ({
        url: "/auth/login",
        method: "POST",
        body: data,
      }),
      transformResponse: (res: ApiResponse<LoginResponse>) => res.data,
      invalidatesTags: ["User"],
    }),

    signup: builder.mutation<LoginResponse, AuthData>({
      query: (data) => ({
        url: "/auth/signup",
        method: "POST",
        body: data,
      }),
      transformResponse: (res: ApiResponse<LoginResponse>) => res.data,
      invalidatesTags: ["User"],
    }),

    logout: builder.mutation<void, void>({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
      invalidatesTags: ["User"],
    }),

    getProfile: builder.query<User, void>({
      query: () => ({
        url: "/auth/profile",
        method: "GET",
      }),
      transformResponse: (res: ApiResponse<User>) => res.data,
      providesTags: ["User"],
    }),

    updateProfile: builder.mutation<User, UpdateProfileData>({
      query: (data) => ({
        url: "/auth/profile",
        method: "PUT",
        body: data,
      }),
      transformResponse: (res: ApiResponse<User>) => res.data,
      invalidatesTags: ["User"],
    }),

    forgotPassword: builder.mutation<ErrorResponse, { email: string }>({
      query: (data) => ({
        url: "/auth/forgot-password",
        method: "POST",
        body: data,
      }),
    }),

    resetPassword: builder.mutation<ErrorResponse, ResetPasswordData>({
      query: (data) => ({
        url: "/auth/reset-password",
        method: "POST",
        body: data,
      }),
    }),

    changePassword: builder.mutation<ErrorResponse, ChangePasswordData>({
      query: (data) => ({
        url: "/auth/change-password",
        method: "POST",
        body: data,
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useLoginMutation,
  useSignupMutation,
  useLogoutMutation,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useChangePasswordMutation,
} = authApi;
