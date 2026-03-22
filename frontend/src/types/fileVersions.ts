

export type FileVersionListItem = {
    id: string;
    versionNumber: number;
    uploadedByUserId: string;
    uploadedByEmail: string;
    mimeType: string;
    size: number;
    extension: string | null;
    createdAt: string;
    isCurrent: boolean;
};

export type FileVersionListResponse = {
    items: FileVersionListItem[];
    total: number;
};

export type FileVersionAccessUrlResponse = {
    url: string;
    versionNumber: number;
};

export type FileVersionRestoreResponse = {
    restoredVersionId: string;
    newVersionNumber: number;
    nodeId: string;
};

export type DiffType = "added" | "removed" | "unchanged";

export type FileVersionDiffLine = {
    type: DiffType;
    fromLineNumber?: number;
    toLineNumber?: number;
    content: string;
};

export type FileVersionDiffResult = {
    fromVersionId: string;
    fromVersionNumber: number;
    toVersionId: string;
    toVersionNumber: number;
    lines: FileVersionDiffLine[];
};

export type GetFileVersionsParams = {
    nodeId: string;
};

export type GetVersionAccessUrlParams = {
    nodeId: string;
    versionId: string;
};

export type RestoreVersionMutationPayload = {
    nodeId: string;
    versionId: string;
};

export type DiffVersionsParams = {
    nodeId: string;
    fromVersionId: string;
    toVersionId: string;
};
