/** Starred Items feature types — mirror backend starred DTOs. */

export type NodeType = "FILE" | "FOLDER";

/** A single starred item returned by the list-starred endpoint. */
export type StarredNode = {
    id: string;
    name: string;
    type: NodeType;
    parentId: string | null;
    ownerId: string;
    mimeType: string | null;
    size: number | null;
    extension: string | null;
    createdAt: string;
    updatedAt: string;
    /** When this user starred the item. */
    starredAt: string;
};

/** Paginated starred list response. */
export type PaginatedStarred = {
    items: StarredNode[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
};

/** Star/unstar status response. */
export type StarStatus = {
    nodeId: string;
    isStarred: boolean;
};
