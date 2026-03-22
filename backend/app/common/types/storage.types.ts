import { NodeType, SharePermission } from "@prisma/client";

export type StorageNodeType = NodeType;
export type StorageSharePermission = SharePermission;

export type NodeAccessLevel = "NONE" | "VIEW" | "EDIT" | "OWNER";

export type StorageNodeAccessLevel = "NONE" | "VIEW" | "EDIT" | "OWNER";

export type StorageActor = {
  userId: string;
  role: "ADMIN" | "USER";
};