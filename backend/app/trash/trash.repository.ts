import { Prisma, type NodeType, type PrismaClient } from "@prisma/client";
import prisma from "../common/lib/prisma";

type TrashListParams = {
    ownerId: string;
    skip: number;
    take: number;
    q?: string;
    sortBy: "trashedAt" | "name" | "purgeAt";
    sortOrder: "asc" | "desc";
    type?: NodeType;
};

type AncestorRestoreRow = {
    id: string;
    name: string;
    type: NodeType;
    parentId: string | null;
    originalParentId: string | null;
    deletedAt: Date | null;
    trashedAt: Date | null;
    ownerId: string;
    depth: number;
};

type RestoreNodeParams = {
    nodeId: string;
    parentId: string | null;
};

type TrashedSubtreeNodeRow = {
    id: string;
    name: string;
    type: NodeType;
    parentId: string | null;
    originalParentId: string | null;
    ownerId: string;
    cloudinaryPublicId: string | null;
    cloudinaryResourceType: string | null;
    deletedAt: Date | null;
    trashedAt: Date | null;
};

type TopLevelTrashNodeRow = {
    id: string;
};

export class TrashRepository {
    constructor(private readonly prismaClient: PrismaClient) {}

    public async findTrashedNodeById(nodeId: string) {
        return this.prismaClient.node.findUnique({
            where: { id: nodeId },
        });
    }

    public async countTrashItems(params: Omit<TrashListParams, "skip" | "take" | "sortBy" | "sortOrder">) {
        return this.prismaClient.node.count({
            where: {
                ownerId: params.ownerId,
                deletedAt: null,
                trashedAt: {
                    not: null,
                },
                ...(params.q
                    ? {
                          name: {
                              contains: params.q,
                              mode: "insensitive",
                          },
                      }
                    : {}),
                ...(params.type
                    ? {
                          type: params.type,
                      }
                    : {}),
            },
        });
    }

    public async findTrashItems(params: TrashListParams) {
        const orderBy: Prisma.NodeOrderByWithRelationInput =
            params.sortBy === "name"
                ? { name: params.sortOrder }
                : params.sortBy === "purgeAt"
                  ? { purgeAt: params.sortOrder }
                  : { trashedAt: params.sortOrder };

        return this.prismaClient.node.findMany({
            where: {
                ownerId: params.ownerId,
                deletedAt: null,
                trashedAt: {
                    not: null,
                },
                ...(params.q
                    ? {
                          name: {
                              contains: params.q,
                              mode: "insensitive",
                          },
                      }
                    : {}),
                ...(params.type
                    ? {
                          type: params.type,
                      }
                    : {}),
            },
            orderBy,
            skip: params.skip,
            take: params.take,
            select: {
                id: true,
                name: true,
                type: true,
                parentId: true,
                ownerId: true,
                originalParentId: true,
                trashedAt: true,
                purgeAt: true,
                createdAt: true,
                updatedAt: true,
            },
        });
    }

    public async findRestoreAncestorChain(nodeId: string): Promise<AncestorRestoreRow[]> {
        return this.prismaClient.$queryRaw<AncestorRestoreRow[]>`
            WITH RECURSIVE ancestors AS (
                SELECT
                    n.id,
                    n.name,
                    n.type,
                    n."parentId",
                    n."originalParentId",
                    n."deletedAt",
                    n."trashedAt",
                    n."ownerId",
                    0::int AS depth
                FROM "nodes" n
                WHERE n.id = ${nodeId}

                UNION ALL

                SELECT
                    p.id,
                    p.name,
                    p.type,
                    p."parentId",
                    p."originalParentId",
                    p."deletedAt",
                    p."trashedAt",
                    p."ownerId",
                    (a.depth + 1)::int AS depth
                FROM "nodes" p
                INNER JOIN ancestors a ON p.id = a."originalParentId"
            )
            SELECT
                id,
                name,
                type,
                "parentId",
                "originalParentId",
                "deletedAt",
                "trashedAt",
                "ownerId",
                depth
            FROM ancestors
            ORDER BY depth DESC;
        `;
    }

    public async findNodeById(nodeId: string) {
        return this.prismaClient.node.findUnique({
            where: { id: nodeId },
            select: {
                id: true,
                name: true,
                type: true,
                parentId: true,
                ownerId: true,
                trashedAt: true,
                purgeAt: true,
                deletedAt: true,
            },
        });
    }

    public async isActiveSiblingNameTaken(params: {
        parentId: string | null;
        name: string;
        excludeNodeId?: string;
    }) {
        const existingNode = await this.prismaClient.node.findFirst({
            where: {
                parentId: params.parentId,
                name: params.name,
                deletedAt: null,
                trashedAt: null,
                ...(params.excludeNodeId
                    ? {
                          id: {
                              not: params.excludeNodeId,
                          },
                      }
                    : {}),
            },
            select: {
                id: true,
            },
        });

        return Boolean(existingNode);
    }

    public async findTrashedSubtrees(rootNodeIds: string[]): Promise<TrashedSubtreeNodeRow[]> {
        if (rootNodeIds.length === 0) return [];
        return this.prismaClient.$queryRaw<TrashedSubtreeNodeRow[]>`
            WITH RECURSIVE descendants AS (
                SELECT
                    n.id,
                    n.name,
                    n.type,
                    n."parentId",
                    n."originalParentId",
                    n."ownerId",
                    n."cloudinaryPublicId",
                    n."cloudinaryResourceType",
                    n."deletedAt",
                    n."trashedAt"
                FROM "nodes" n
                WHERE n.id IN (${Prisma.join(rootNodeIds)})
                  AND n."deletedAt" IS NULL
                  AND n."trashedAt" IS NOT NULL

                UNION ALL

                SELECT
                    child.id,
                    child.name,
                    child.type,
                    child."parentId",
                    child."originalParentId",
                    child."ownerId",
                    child."cloudinaryPublicId",
                    child."cloudinaryResourceType",
                    child."deletedAt",
                    child."trashedAt"
                FROM "nodes" child
                INNER JOIN descendants d ON child."parentId" = d.id
                WHERE child."deletedAt" IS NULL
                  AND child."trashedAt" IS NOT NULL
                  AND child."ownerId" = d."ownerId"
            )
            SELECT
                id,
                name,
                type,
                "parentId",
                "originalParentId",
                "ownerId",
                "cloudinaryPublicId",
                "cloudinaryResourceType",
                "deletedAt",
                "trashedAt"
            FROM descendants;
        `;
    }

    public async findTopLevelTrashedNodesForOwner(ownerId: string): Promise<TopLevelTrashNodeRow[]> {
        return this.prismaClient.$queryRaw<TopLevelTrashNodeRow[]>`
            SELECT n.id
            FROM "nodes" n
            LEFT JOIN "nodes" p ON p.id = n."parentId"
            WHERE n."ownerId" = ${ownerId}
              AND n."deletedAt" IS NULL
              AND n."trashedAt" IS NOT NULL
              AND (
                n."parentId" IS NULL
                OR p.id IS NULL
                OR p."deletedAt" IS NOT NULL
                OR p."trashedAt" IS NULL
              );
        `;
    }

    public async findTopLevelExpiredTrashedNodes(now: Date): Promise<TopLevelTrashNodeRow[]> {
        return this.prismaClient.$queryRaw<TopLevelTrashNodeRow[]>`
            SELECT n.id
            FROM "nodes" n
            LEFT JOIN "nodes" p ON p.id = n."parentId"
            WHERE n."deletedAt" IS NULL
              AND n."trashedAt" IS NOT NULL
              AND n."purgeAt" IS NOT NULL
              AND n."purgeAt" <= ${now}
              AND (
                n."parentId" IS NULL
                OR p.id IS NULL
                OR p."deletedAt" IS NOT NULL
                OR p."trashedAt" IS NULL
              );
        `;
    }

    public async deactivatePublicLinksForNodeIds(nodeIds: string[]) {
        if (nodeIds.length === 0) {
            return { count: 0 };
        }

        return this.prismaClient.publicShareLink.updateMany({
            where: {
                nodeId: {
                    in: nodeIds,
                },
            },
            data: {
                isActive: false,
            },
        });
    }

    public async deleteSharesForNodeIds(nodeIds: string[]) {
        if (nodeIds.length === 0) {
            return { count: 0 };
        }

        return this.prismaClient.share.deleteMany({
            where: {
                nodeId: {
                    in: nodeIds,
                },
            },
        });
    }

    public async runInTransaction<T>(callback: (tx: Prisma.TransactionClient) => Promise<T>) {
        return this.prismaClient.$transaction((tx) => callback(tx));
    }

    public getTransactionRepository(tx: Prisma.TransactionClient) {
        return new TrashTransactionRepository(tx);
    }
}

class TrashTransactionRepository {
    constructor(private readonly transactionClient: Prisma.TransactionClient) {}

    public async isActiveSiblingNameTaken(params: {
        parentId: string | null;
        name: string;
        excludeNodeId?: string;
    }) {
        const existingNode = await this.transactionClient.node.findFirst({
            where: {
                parentId: params.parentId,
                name: params.name,
                deletedAt: null,
                trashedAt: null,
                ...(params.excludeNodeId
                    ? {
                          id: {
                              not: params.excludeNodeId,
                          },
                      }
                    : {}),
            },
            select: {
                id: true,
            },
        });

        return Boolean(existingNode);
    }

    public async findNodeById(nodeId: string) {
        return this.transactionClient.node.findUnique({
            where: { id: nodeId },
            select: {
                id: true,
                name: true,
                type: true,
                parentId: true,
                originalParentId: true,
                ownerId: true,
                deletedAt: true,
                trashedAt: true,
                purgeAt: true,
            },
        });
    }

    public async restoreNode(params: RestoreNodeParams) {
        return this.transactionClient.node.update({
            where: { id: params.nodeId },
            data: {
                parentId: params.parentId,
                trashedAt: null,
                trashedByUserId: null,
                purgeAt: null,
            },
        });
    }

    public async clearTrashForNodeIds(nodeIds: string[]) {
        if (nodeIds.length === 0) {
            return { count: 0 };
        }

        return this.transactionClient.node.updateMany({
            where: {
                id: {
                    in: nodeIds,
                },
                deletedAt: null,
                trashedAt: {
                    not: null,
                },
            },
            data: {
                trashedAt: null,
                trashedByUserId: null,
                purgeAt: null,
            },
        });
    }

    public async markNodeIdsAsDeleted(nodeIds: string[], deletedAt: Date) {
        if (nodeIds.length === 0) {
            return { count: 0 };
        }

        return this.transactionClient.node.updateMany({
            where: {
                id: {
                    in: nodeIds,
                },
                deletedAt: null,
            },
            data: {
                deletedAt,
                trashedAt: null,
                trashedByUserId: null,
                purgeAt: null,
            },
        });
    }

    public async deactivatePublicLinksForNodeIds(nodeIds: string[]) {
        if (nodeIds.length === 0) {
            return { count: 0 };
        }

        return this.transactionClient.publicShareLink.updateMany({
            where: {
                nodeId: {
                    in: nodeIds,
                },
            },
            data: {
                isActive: false,
            },
        });
    }

    public async deleteSharesForNodeIds(nodeIds: string[]) {
        if (nodeIds.length === 0) {
            return { count: 0 };
        }

        return this.transactionClient.share.deleteMany({
            where: {
                nodeId: {
                    in: nodeIds,
                },
            },
        });
    }
}

export const trashRepository = new TrashRepository(prisma);