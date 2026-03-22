/** Dashboard feature types — mirror the backend DTOs for type-safe API consumption. */

export type NodeType = "FILE" | "FOLDER";

/** A starred node as returned by the dashboard endpoint (small snapshot). */
export type DashboardStarredItem = {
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
    starredAt: string;
};

/** A recent file as returned by the dashboard endpoint. */
export type DashboardRecentFile = {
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
    activityType: "OPENED" | "UPLOADED" | "MODIFIED";
    lastAccessedAt: string;
};

/** A shared-with-me item as returned by the dashboard endpoint. */
export type DashboardSharedItem = {
    id: string;
    name: string;
    type: NodeType;
    parentId: string | null;
    ownerId: string;
    permission: "VIEW" | "EDIT";
    sharedAt: string;
    isDeleted?: boolean;
};

/** Full dashboard response shape. */
export type DashboardResponse = {
    starred: DashboardStarredItem[];
    recentFiles: DashboardRecentFile[];
    sharedWithMe: DashboardSharedItem[];
};
