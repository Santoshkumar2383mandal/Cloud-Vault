/** Recent Files feature types — mirror backend recent DTOs. */

export type NodeType = "FILE" | "FOLDER";

export type ActivityType = "OPENED" | "UPLOADED" | "MODIFIED";

/** A single recently-accessed file. */
export type RecentFile = {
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
    activityType: ActivityType;
    lastAccessedAt: string;
};

/** Paginated recent files response. */
export type PaginatedRecent = {
    items: RecentFile[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
};
