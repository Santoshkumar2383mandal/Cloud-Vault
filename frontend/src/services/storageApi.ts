import { baseApi } from "./baseApi";
import type {
    ApiSuccessResponse,
    CreateFileNodePayload,
    CreateFolderPayload,
    GenerateUploadSignaturePayload,
    GenerateUploadSignatureResponse,
    NodeBreadcrumbs,
    PaginatedNodeList,
    RenameNodePayload,
    StorageNode,
    FileAccessUrlResponse,
} from "../types/storage";

const storageApiSlice = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getRootChildren: builder.query<
            ApiSuccessResponse<PaginatedNodeList>,
            { page?: number; limit?: number; adminView?: boolean }
        >({
            query: ({ page = 1, limit = 20, adminView }) => ({
                url: `/storage/root/children`,
                method: "GET",
                params: { page, limit, ...(adminView ? { adminView: true } : {}) },
            }),
            providesTags: ["Storage"],
        }),

        getFolderChildren: builder.query<
            ApiSuccessResponse<PaginatedNodeList>,
            { folderId: string; page?: number; limit?: number; adminView?: boolean }
        >({
            query: ({ folderId, page = 1, limit = 20, adminView }) => ({
                url: `/storage/${folderId}/children`,
                method: "GET",
                params: { page, limit, ...(adminView ? { adminView: true } : {}) },
            }),
            providesTags: (_result, _error, arg) => [{ type: "Storage", id: arg.folderId }],
        }),

        getNodeById: builder.query<ApiSuccessResponse<StorageNode>, string>({
            query: (nodeId) => ({
                url: `/storage/${nodeId}`,
                method: "GET",
            }),
            providesTags: (_result, _error, nodeId) => [{ type: "Storage", id: nodeId }],
        }),

        getBreadcrumbs: builder.query<ApiSuccessResponse<NodeBreadcrumbs>, string>({
            query: (nodeId) => ({
                url: `/storage/${nodeId}/breadcrumbs`,
                method: "GET",
            }),
            providesTags: (_result, _error, nodeId) => [{ type: "Storage", id: `breadcrumbs-${nodeId}` }],
        }),

        createFolder: builder.mutation<ApiSuccessResponse<StorageNode>, CreateFolderPayload>({
            query: (body) => ({
                url: `/storage/folders`,
                method: "POST",
                body,
            }),
            invalidatesTags: ["Storage", "Share"],
        }),

        renameNode: builder.mutation<ApiSuccessResponse<StorageNode>, { nodeId: string; body: RenameNodePayload }>({
            query: ({ nodeId, body }) => ({
                url: `/storage/${nodeId}/rename`,
                method: "PATCH",
                body,
            }),
            invalidatesTags: ["Storage", "Share"],
        }),

        deleteNode: builder.mutation<ApiSuccessResponse<StorageNode>, string>({
            query: (nodeId) => ({
                url: `/storage/${nodeId}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Storage", "Share"],
        }),

        generateUploadSignature: builder.mutation<
            ApiSuccessResponse<GenerateUploadSignatureResponse>,
            GenerateUploadSignaturePayload
        >({
            query: (body) => ({
                url: `/storage/uploads/sign`,
                method: "POST",
                body,
            }),
        }),

        createFileNode: builder.mutation<ApiSuccessResponse<StorageNode>, CreateFileNodePayload>({
            query: (body) => ({
                url: `/storage/files`,
                method: "POST",
                body,
            }),
            invalidatesTags: ["Storage", "Share"],
        }),

        getFileAccessUrl: builder.query<ApiSuccessResponse<FileAccessUrlResponse>, string>({
            query: (nodeId) => ({
                url: `/storage/${nodeId}/access-url`,
                method: "GET",
            }),
        }),
    }),
});

export const {
    useGetRootChildrenQuery,
    useGetFolderChildrenQuery,
    useGetNodeByIdQuery,
    useGetBreadcrumbsQuery,
    useCreateFolderMutation,
    useRenameNodeMutation,
    useDeleteNodeMutation,
    useGenerateUploadSignatureMutation,
    useCreateFileNodeMutation,
    useLazyGetFileAccessUrlQuery,
} = storageApiSlice;