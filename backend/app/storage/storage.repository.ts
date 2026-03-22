import { Prisma } from "@prisma/client";
import type { PrismaClient } from "@prisma/client";

type CreateFolderRecordInput = {
    name: string;
    parentId: string | null;
    ownerId: string;
};

type CreateFileRecordInput = {
    name: string;
    parentId: string | null;
    ownerId: string;
    mimeType: string;
    size: number;
    extension: string | null;
    cloudinaryPublicId: string;
    cloudinaryResourceType: string;
};

type FindChildrenParams = {
    parentId: string | null;
    skip: number;
    take: number;
};

type RenameNodeParams = {
    nodeId: string;
    name: string;
};

type TrashNodesParams = {
    nodeIds: string[];
    trashedAt: Date;
    trashedByUserId: string;
    purgeAt: Date;
};

type AncestorRow = {
    id: string;
    name: string;
    type: "FILE" | "FOLDER";
    parentId: string | null;
    deletedAt: Date | null;
    trashedAt: Date | null;
    depth: number;
};

type DescendantRow = {
    id: string;
};

export class StorageRepository {
    constructor(private readonly prisma: PrismaClient) { }

    public async findNodeById(id: string) {
        return this.prisma.node.findUnique({
            where: { id },
        });
    }

    public async createFolder(data: CreateFolderRecordInput) {
        return this.prisma.node.create({
            data: {
                name: data.name,
                type: "FOLDER",
                parentId: data.parentId,
                ownerId: data.ownerId,
            },
        });
    }

    public async createFile(data: CreateFileRecordInput) {
        return this.prisma.node.create({
            data: {
                name: data.name,
                type: "FILE",
                parentId: data.parentId,
                ownerId: data.ownerId,
                mimeType: data.mimeType,
                size: data.size,
                extension: data.extension,
                cloudinaryPublicId: data.cloudinaryPublicId,
                cloudinaryResourceType: data.cloudinaryResourceType,
            },
        });
    }

    public async countChildren(parentId: string | null, ownerId?: string) {
        return this.prisma.node.count({
            where: {
                parentId,
                ...(ownerId ? { ownerId } : {}),
                trashedAt: null,
                deletedAt: null,
            },
        });
    }

    public async findChildren(params: FindChildrenParams, ownerId?: string) {
        return this.prisma.node.findMany({
            where: {
                parentId: params.parentId,
                ...(ownerId ? { ownerId } : {}),
                trashedAt: null,
                deletedAt: null,
            },
            orderBy: [{ type: "asc" }, { name: "asc" }],
            skip: params.skip,
            take: params.take,
            select: {
                id: true,
                name: true,
                type: true,
                parentId: true,
                ownerId: true,
                createdAt: true,
                updatedAt: true,
                mimeType: true,
                size: true,
                extension: true,
                owner: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                    },
                },
            },
        });
    }

    public async isSiblingNameTaken(params: {
        parentId: string | null;
        name: string;
        excludeNodeId?: string;
    }) {
        const existingNode = await this.prisma.node.findFirst({
            where: {
                parentId: params.parentId,
                name: params.name,
                trashedAt: null,
                deletedAt: null,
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

    /**
     * Returns the active (non-trashed, non-deleted) sibling node with the given name,
     * or null if no active sibling exists.
     * Unlike isSiblingNameTaken which returns a boolean, this returns the sibling's
     * identity and type so the caller can branch logic on FILE vs FOLDER conflicts.
     */
    public async findActiveSiblingByName(params: {
        parentId: string | null;
        name: string;
        excludeNodeId?: string;
    }) {
        return this.prisma.node.findFirst({
            where: {
                parentId: params.parentId,
                name: params.name,
                trashedAt: null,
                deletedAt: null,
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
                type: true,
                name: true,
            },
        });
    }

    public async renameNode(params: RenameNodeParams) {
        return this.prisma.node.update({
            where: {
                id: params.nodeId,
            },
            data: {
                name: params.name,
            },
        });
    }

    public async findAncestorChain(nodeId: string) {
        const rows = await this.prisma.$queryRaw<AncestorRow[]>`
      WITH RECURSIVE ancestors AS (
        SELECT
          n.id,
          n.name,
          n.type,
          n."parentId",
          n."deletedAt",
          n."trashedAt",
          0::int AS depth
        FROM "nodes" n
        WHERE n.id = ${nodeId}
          AND n."deletedAt" IS NULL
          AND n."trashedAt" IS NULL

        UNION ALL

        SELECT
          p.id,
          p.name,
          p.type,
          p."parentId",
          p."deletedAt",
          p."trashedAt",
          (a.depth + 1)::int AS depth
        FROM "nodes" p
        INNER JOIN ancestors a ON p.id = a."parentId"
        WHERE p."deletedAt" IS NULL
          AND p."trashedAt" IS NULL
      )
      SELECT id, name, type, "parentId", "deletedAt", "trashedAt", depth
      FROM ancestors
      ORDER BY depth DESC;
    `;

        return rows;
    }

    public async findDescendantNodeIds(rootNodeId: string) {
        const rows = await this.prisma.$queryRaw<DescendantRow[]>`
      WITH RECURSIVE descendants AS (
        SELECT n.id
        FROM "nodes" n
        WHERE n.id = ${rootNodeId}
          AND n."deletedAt" IS NULL
          AND n."trashedAt" IS NULL

        UNION ALL

        SELECT child.id
        FROM "nodes" child
        INNER JOIN descendants d ON child."parentId" = d.id
        WHERE child."deletedAt" IS NULL
          AND child."trashedAt" IS NULL
      )
      SELECT id
      FROM descendants;
    `;

        return rows.map((row) => row.id);
    }

    public async moveNodesToTrash(params: TrashNodesParams) {
        if (params.nodeIds.length === 0) {
            return { count: 0 };
        }

        return this.prisma.node.updateMany({
            where: {
                id: {
                    in: params.nodeIds,
                },
                deletedAt: null,
                trashedAt: null,
            },
            data: {
                trashedAt: params.trashedAt,
                trashedByUserId: params.trashedByUserId,
                purgeAt: params.purgeAt,
                originalParentId: undefined,
            },
        });
    }

    public async preserveOriginalParentsForTrash(nodeIds: string[]) {
        if (nodeIds.length === 0) {
            return;
        }

        // Single batch UPDATE: for each node, set originalParentId to COALESCE(originalParentId, parentId).
        // Nodes that already have an originalParentId keep it; nodes without one get their current parentId.
        // This replaces the previous N+1 pattern (findMany + one UPDATE per node).
        // Prisma.join() is the documented way to pass a list into a raw query — produces parameterized IN (...).
        const idList = Prisma.join(nodeIds);
        await this.prisma.$executeRaw`
            UPDATE "nodes"
            SET "originalParentId" = COALESCE("originalParentId", "parentId")
            WHERE id IN (${idList})
              AND "deletedAt" IS NULL
              AND "trashedAt" IS NULL
        `;
    }
}