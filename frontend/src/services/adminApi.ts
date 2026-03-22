import { baseApi } from "./baseApi";
import type { ApiSuccessResponse } from "../types/storage";
import type { 
    PaginatedSharesList, 
    PaginatedActivityList 
} from "../types/admin";

const adminApiSlice = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getRecentShares: builder.query<ApiSuccessResponse<PaginatedSharesList>, { page: number; limit: number }>({
            query: (params) => ({
                url: `/admin/shares/recent`,
                method: "GET",
                params,
            }),
            providesTags: ["AdminShares"],
        }),
        getActivityFeed: builder.query<ApiSuccessResponse<PaginatedActivityList>, { page: number; limit: number }>({
            query: (params) => ({
                url: `/admin/activity`,
                method: "GET",
                params,
            }),
            providesTags: ["AdminActivity"],
        }),
    }),
});

export const { useGetRecentSharesQuery, useGetActivityFeedQuery } = adminApiSlice;
