import type { NodeType } from "./storage";

export type TrashSortBy = "trashedAt" | "name" | "purgeAt";
export type TrashSortOrder = "asc" | "desc";

export type TrashListItem = {
    id: string;
    name: string;
    type: NodeType;
    parentId: string | null;
    ownerId: string;
    originalParentId: string | null;
    trashedAt: string;
    purgeAt: string | null;
    createdAt: string;
    updatedAt: string;
};

export type PaginatedTrashList = {
    items: TrashListItem[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
};

export type TrashListQueryParams = {
    page?: number;
    limit?: number;
    q?: string;
    sortBy?: TrashSortBy;
    sortOrder?: TrashSortOrder;
    type?: NodeType;
};

export type RestoreTrashItemResponse = {
    restoredNodeIds: string[];
    item: {
        id: string;
        name: string;
        type: NodeType;
        parentId: string | null;
        ownerId: string;
        trashedAt: string | null;
        purgeAt: string | null;
        deletedAt: string | null;
    } | null;
};

export type RestoreAllTrashItemsResponse = {
    restoredRootNodeIds: string[];
    restoredNodeIds: string[];
};

export type EmptyTrashResponse = {
    purgedRootNodeIds: string[];
    purgedNodeIds: string[];
};