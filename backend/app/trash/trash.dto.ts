import type { NodeType } from "@prisma/client";

export type TrashActor = {
    userId: string;
    role: "ADMIN" | "USER";
};

export type ListTrashQueryDto = {
    page: number;
    limit: number;
    q?: string;
    sortBy: "trashedAt" | "name" | "purgeAt";
    sortOrder: "asc" | "desc";
    type?: NodeType;
};

export type TrashListItemDto = {
    id: string;
    name: string;
    type: NodeType;
    parentId: string | null;
    ownerId: string;
    originalParentId: string | null;
    trashedAt: Date;
    purgeAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
};

export type PaginatedTrashListDto = {
    items: TrashListItemDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
};

export type RestoreTrashResultDto = {
    restoredNodeIds: string[];
    item: {
        id: string;
        name: string;
        type: NodeType;
        parentId: string | null;
        ownerId: string;
        trashedAt: Date | null;
        purgeAt: Date | null;
        deletedAt: Date | null;
    } | null;
};

export type RestoreAllTrashResultDto = {
    restoredRootNodeIds: string[];
    restoredNodeIds: string[];
};

export type EmptyTrashResultDto = {
    purgedRootNodeIds: string[];
    purgedNodeIds: string[];
};