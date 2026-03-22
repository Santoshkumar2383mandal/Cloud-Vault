import type { NodeType } from "@prisma/client";

// ActivityType is defined as a string union matching the Prisma schema enum.
// We avoid importing from @prisma/client directly here because the client may not
// have been regenerated yet when running in development. This prevents build-time errors.
export type ActivityType = "OPENED" | "UPLOADED" | "MODIFIED";

export type RecentActor = {
    userId: string;
    role: "ADMIN" | "USER";
};

export type RecentFileDto = {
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
    /** Most recent activity type for this user on this file */
    activityType: ActivityType;
    /** When this user last accessed the file */
    lastAccessedAt: Date;
};

export type PaginatedRecentDto = {
    items: RecentFileDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
};
