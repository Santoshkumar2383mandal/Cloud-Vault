import { baseApi } from "./baseApi";
import type {
    EmptyTrashResponse,
    PaginatedTrashList,
    RestoreAllTrashItemsResponse,
    RestoreTrashItemResponse,
    TrashListQueryParams,
} from "../types/trash";
import type { ApiSuccessResponse } from "../types/storage";

export const trashApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getTrashItems: builder.query<ApiSuccessResponse<PaginatedTrashList>, TrashListQueryParams | void>({
            query: (params) => ({
                url: "/trash",
                method: "GET",
                params: {
                    page: params?.page ?? 1,
                    limit: params?.limit ?? 20,
                    q: params?.q,
                    sortBy: params?.sortBy ?? "trashedAt",
                    sortOrder: params?.sortOrder ?? "desc",
                    type: params?.type,
                },
            }),
            providesTags: ["Storage"],
        }),

        restoreTrashItem: builder.mutation<ApiSuccessResponse<RestoreTrashItemResponse>, string>({
            query: (nodeId) => ({
                url: `/trash/${nodeId}/restore`,
                method: "POST",
            }),
            invalidatesTags: ["Storage"],
        }),

        restoreAllTrashItems: builder.mutation<ApiSuccessResponse<RestoreAllTrashItemsResponse>, void>({
            query: () => ({
                url: "/trash/restore-all",
                method: "POST",
            }),
            invalidatesTags: ["Storage"],
        }),

        emptyTrash: builder.mutation<ApiSuccessResponse<EmptyTrashResponse>, void>({
            query: () => ({
                url: "/trash/empty",
                method: "DELETE",
            }),
            invalidatesTags: ["Storage"],
        }),
    }),
});

export const {
    useGetTrashItemsQuery,
    useRestoreTrashItemMutation,
    useRestoreAllTrashItemsMutation,
    useEmptyTrashMutation,
} = trashApi;