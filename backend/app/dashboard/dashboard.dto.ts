import type { NodeType } from "@prisma/client";
import type { ActivityType } from "../recent/recent.dto";

export type DashboardActor = {
    userId: string;
    role: "ADMIN" | "USER";
};

type NodeSnapshot = {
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
    isDeleted?: boolean;
};

export type DashboardStarredItemDto = NodeSnapshot & {
    starredAt: Date;
};

export type DashboardRecentFileDto = NodeSnapshot & {
    activityType: ActivityType;
    lastAccessedAt: Date;
};

export type DashboardSharedItemDto = {
    id: string;
    nodeId: string;
    permission: "VIEW" | "EDIT";
    isDeleted?: boolean;
    node: NodeSnapshot;
};

export type DashboardResponseDto = {
    starred: DashboardStarredItemDto[];
    recentFiles: DashboardRecentFileDto[];
    sharedWithMe: DashboardSharedItemDto[];
};
