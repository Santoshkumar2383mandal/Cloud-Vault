import type { StorageActor } from "../common/types/storage.types";

// Re-export for convenience within the file-versions module.
export type FileVersionActor = StorageActor;

export type FileVersionListItemDto = {
    id: string;
    versionNumber: number;
    uploadedByUserId: string;
    uploadedByEmail: string;
    mimeType: string;
    size: number;
    extension: string | null;
    createdAt: Date;
    isCurrent: boolean;
};

export type FileVersionListDto = {
    items: FileVersionListItemDto[];
    total: number;
};

export type FileVersionAccessUrlDto = {
    url: string;
    versionNumber: number;
};

export type FileVersionRestoreResultDto = {
    restoredVersionId: string;
    newVersionNumber: number;
    nodeId: string;
};

/** Structured diff output for frontend rendering. */
export type DiffLineDto = {
    /** "added", "removed", or "unchanged" */
    type: "added" | "removed" | "unchanged";
    /** 1-based line number in the "from" version (undefined for added lines) */
    fromLineNumber?: number;
    /** 1-based line number in the "to" version (undefined for removed lines) */
    toLineNumber?: number;
    content: string;
};

export type FileVersionDiffResultDto = {
    fromVersionId: string;
    fromVersionNumber: number;
    toVersionId: string;
    toVersionNumber: number;
    lines: DiffLineDto[];
};
