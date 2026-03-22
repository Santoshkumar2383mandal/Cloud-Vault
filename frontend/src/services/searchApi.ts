import { baseApi } from "./baseApi";
import type { ApiSuccessResponse } from "../types/storage";
import type { PaginatedSearchList, SearchQueryPayload } from "../types/search";

const searchApiSlice = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        searchNodes: builder.query<ApiSuccessResponse<PaginatedSearchList>, SearchQueryPayload>({
            query: (params) => ({
                url: `/search`,
                method: "GET",
                params,
            }),
            providesTags: ["Search"],
        }),
    }),
});

export const { useSearchNodesQuery, useLazySearchNodesQuery } = searchApiSlice;
