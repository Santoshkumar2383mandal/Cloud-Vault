export type AdminShareRecord = {
    id: string;
    createdAt: string;
    node: { name: string; type: string };
    sharedByUser: { fullName: string; email: string };
    sharedWithUser: { fullName: string; email: string };
};

export type AdminActivityRecord = {
    id: string;
    type: "NODE_CREATED" | "SHARE_CREATED";
    actor: string;
    target: string;
    targetUser?: string;
    timestamp: string;
};

export type PaginatedSharesList = {
    items: AdminShareRecord[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
};

export type PaginatedActivityList = {
    items: AdminActivityRecord[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
};
