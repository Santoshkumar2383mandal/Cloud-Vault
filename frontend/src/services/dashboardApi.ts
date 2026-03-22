/**
 * RTK Query API for Dashboard endpoints.
 * Fetches aggregated starred + recent + shared-with-me data in a single request.
 * Dashboard data is per-user (userId is read from JWT on the backend).
 */
import { baseApi } from "./baseApi";
import type { DashboardResponse } from "../types/dashboard";
import type { ApiSuccessResponse } from "../types/storage";

export const dashboardApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getDashboard: builder.query<ApiSuccessResponse<DashboardResponse>, void>({
            query: () => ({
                url: "/dashboard",
                method: "GET",
            }),
            providesTags: ["Dashboard"],
        }),
    }),
});

export const { useGetDashboardQuery } = dashboardApi;
