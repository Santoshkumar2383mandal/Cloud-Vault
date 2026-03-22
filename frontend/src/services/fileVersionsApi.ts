import { baseApi } from "./baseApi";
import type { ApiSuccessResponse } from "../types/storage";
import type {
    FileVersionListResponse,
    FileVersionAccessUrlResponse,
    FileVersionRestoreResponse,
    FileVersionDiffResult,
    GetFileVersionsParams,
    GetVersionAccessUrlParams,
    RestoreVersionMutationPayload,
    DiffVersionsParams,
} from "../types/fileVersions";

export const fileVersionsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getFileVersions: builder.query<ApiSuccessResponse<FileVersionListResponse>, GetFileVersionsParams>({
            query: ({ nodeId }) => ({ url: `/files/${nodeId}/versions` }),
            providesTags: (_result, _error, { nodeId }) => [{ type: "Storage", id: `VERSIONS_${nodeId}` }],
        }),

        getVersionAccessUrl: builder.query<ApiSuccessResponse<FileVersionAccessUrlResponse>, GetVersionAccessUrlParams>({
            query: ({ nodeId, versionId }) => ({ url: `/files/${nodeId}/versions/${versionId}/access-url` }),
        }),

        restoreVersion: builder.mutation<ApiSuccessResponse<FileVersionRestoreResponse>, RestoreVersionMutationPayload>({
            query: ({ nodeId, versionId }) => ({
                url: `/files/${nodeId}/versions/${versionId}/restore`,
                method: "POST",
            }),
            // Restoring a version creates a new version and updates the node metadata.
            invalidatesTags: (_result, _error, { nodeId }) => [
                { type: "Storage", id: `VERSIONS_${nodeId}` },
                { type: "Storage", id: nodeId },
                "Storage",
                "Share",
                "Recent",
            ],
        }),

        getDiffVersions: builder.query<ApiSuccessResponse<FileVersionDiffResult>, DiffVersionsParams>({
            query: ({ nodeId, fromVersionId, toVersionId }) => ({
                url: `/files/${nodeId}/versions/diff`,
                params: {
                    from: fromVersionId,
                    to: toVersionId
                }
            }),
        }),
    }),
});

export const {
    useGetFileVersionsQuery,
    useLazyGetVersionAccessUrlQuery,
    useRestoreVersionMutation,
    useGetDiffVersionsQuery,
    useLazyGetDiffVersionsQuery
} = fileVersionsApi;
