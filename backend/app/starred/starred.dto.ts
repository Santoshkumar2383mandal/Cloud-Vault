import type { NodeType } from "@prisma/client";

export type StarActor = {
    userId: string;
    role: "ADMIN" | "USER";
};

export type StarredNodeDto = {
    id: string;
    name: string;
    type: NodeType;
    parentId: string | null;
    ownerId: string;
    mimeType: string | null;
    size: number | null;
    extension: string | null;
    createdAt: Date;
    updatedAt: Date;
    /** When this user starred the item */
    starredAt: Date;
};

export type PaginatedStarredDto = {
    items: StarredNodeDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
};

export type StarStatusDto = {
    nodeId: string;
    isStarred: boolean;
};
