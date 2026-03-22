/**
 * RTK Query API for Recent Files endpoints.
 * Recent data is per-user — backend reads userId from JWT.
 */
import { baseApi } from "./baseApi";
import type { PaginatedRecent } from "../types/recent";
import type { ApiSuccessResponse } from "../types/storage";

type ListRecentParams = {
    page?: number;
    limit?: number;
};

export const recentApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        /** Paginated list of recently accessed files for the authenticated user. */
        getRecentFiles: builder.query<ApiSuccessResponse<PaginatedRecent>, ListRecentParams | void>({
            query: (params) => ({
                url: "/recent",
                method: "GET",
                params: {
                    page: params?.page ?? 1,
                    limit: params?.limit ?? 20,
                },
            }),
            providesTags: ["Recent"],
        }),
    }),
});

export const { useGetRecentFilesQuery } = recentApi;
