/**
 * RTK Query API for Starred Items endpoints.
 * All starred data is per-user — the backend reads userId from the JWT.
 * Starring/unstarring invalidates the "Starred" and "Dashboard" tags.
 */
import { baseApi } from "./baseApi";
import type { PaginatedStarred, StarStatus } from "../types/starred";
import type { ApiSuccessResponse } from "../types/storage";

type ListStarredParams = {
    page?: number;
    limit?: number;
};

export const starredApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        /** Paginated list of starred items for the authenticated user. */
        getStarredItems: builder.query<ApiSuccessResponse<PaginatedStarred>, ListStarredParams | void>({
            query: (params) => ({
                url: "/starred",
                method: "GET",
                params: {
                    page: params?.page ?? 1,
                    limit: params?.limit ?? 20,
                },
            }),
            providesTags: ["Starred"],
        }),

        /** Star a specific node. */
        starNode: builder.mutation<ApiSuccessResponse<StarStatus>, string>({
            query: (nodeId) => ({
                url: `/starred/${nodeId}`,
                method: "POST",
            }),
            // Invalidate both Starred and Dashboard so the dashboard panel refreshes
            invalidatesTags: ["Starred", "Dashboard"],
        }),

        /** Unstar a specific node. */
        unstarNode: builder.mutation<ApiSuccessResponse<StarStatus>, string>({
            query: (nodeId) => ({
                url: `/starred/${nodeId}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Starred", "Dashboard"],
        }),

        /** Check star status for a single node. */
        getStarStatus: builder.query<ApiSuccessResponse<StarStatus>, string>({
            query: (nodeId) => ({
                url: `/starred/${nodeId}/status`,
                method: "GET",
            }),
            providesTags: (_result, _error, nodeId) => [{ type: "Starred", id: nodeId }],
        }),
    }),
});

export const {
    useGetStarredItemsQuery,
    useStarNodeMutation,
    useUnstarNodeMutation,
    useGetStarStatusQuery,
} = starredApi;
