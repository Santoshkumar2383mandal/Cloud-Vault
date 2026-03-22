export type SharePermission = "VIEW" | "EDIT";

export type ShareRecord = {
    id: string;
    nodeId: string;
    sharedWithUserId: string;
    sharedWithUser?: {
        id: string;
        email: string;
        fullName: string;
    };
    permission: SharePermission;
    createdAt: string;
    updatedAt: string;
};

export type CreateSharePayload = {
    nodeId: string;
    email: string;
    permission: SharePermission;
};

export type UpdateSharePayload = {
    permission: SharePermission;
};

export type SharedWithMeItem = {
    shareId: string;
    permission: SharePermission;
    nodeId: string;
    nodeName: string;
    nodeType: "FILE" | "FOLDER";
    ownerId: string;
    owner?: {
        email: string;
        fullName: string;
    };
    sharedAt: string;
    mimeType?: string | null;
    size?: number | null;
    extension?: string | null;
    isDeleted?: boolean;
};
