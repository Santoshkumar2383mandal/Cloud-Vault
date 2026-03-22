import type { PrismaClient, NodeType } from "@prisma/client";
import prisma from "../common/lib/prisma";

export type PublicLinkAncestorRow = {
    id: string;
    name: string;
    type: NodeType;
    parentId: string | null;
    deletedAt: Date | null;
    trashedAt: Date | null;
    depth: number;
};

type PublicScopeDescendantRow = {
    id: string;
};

export class PublicLinksRepository {
    constructor(private readonly prismaClient: PrismaClient) { }

    public async findNodeById(nodeId: string) {
        return this.prismaClient.node.findUnique({
            where: { id: nodeId },
        });
    }

    public async findPublicLinkByToken(token: string) {
        return this.prismaClient.publicShareLink.findUnique({
            where: {
                token,
            },
            include: {
                node: true,
            },
        });
    }

    public async findPublicLinkById(id: string) {
        return this.prismaClient.publicShareLink.findUnique({
            where: {
                id,
            },
            include: {
                node: true,
            },
        });
    }

    public async findPublicLinksByNodeId(nodeId: string, skip: number, take: number) {
        return this.prismaClient.publicShareLink.findMany({
            where: {
                nodeId,
            },
            orderBy: [{ createdAt: "desc" }],
            skip,
            take,
        });
    }

    public async countPublicLinksByNodeId(nodeId: string) {
        return this.prismaClient.publicShareLink.count({
            where: {
                nodeId,
            },
        });
    }

    public async createPublicLink(data: {
        nodeId: string;
        token: string;
        createdByUserId: string;
        expiresAt?: Date | null;
    }) {
        return this.prismaClient.publicShareLink.create({
            data,
        });
    }

    public async revokePublicLink(linkId: string) {
        return this.prismaClient.publicShareLink.update({
            where: {
                id: linkId,
            },
            data: {
                isActive: false,
            },
        });
    }

    public async deletePublicLink(linkId: string) {
        return this.prismaClient.publicShareLink.delete({
            where: {
                id: linkId,
            },
        });
    }

    public async findAncestorChainFromNodeId(nodeId: string): Promise<PublicLinkAncestorRow[]> {
        return this.prismaClient.$queryRaw<PublicLinkAncestorRow[]>`
      WITH RECURSIVE ancestors AS (
        SELECT n.id, n.name, n.type, n."parentId", n."deletedAt", n."trashedAt", 0::int AS depth
        FROM "nodes" n
        WHERE n.id = ${nodeId}
          AND n."deletedAt" IS NULL
          AND n."trashedAt" IS NULL

        UNION ALL

        SELECT p.id, p.name, p.type, p."parentId", p."deletedAt", p."trashedAt", (a.depth + 1)::int AS depth
        FROM "nodes" p
        INNER JOIN ancestors a ON p.id = a."parentId"
        WHERE p."deletedAt" IS NULL
          AND p."trashedAt" IS NULL
      )
      SELECT id, name, type, "parentId", "deletedAt", "trashedAt", depth
      FROM ancestors
      ORDER BY depth DESC;
    `;
    }

    public async findChildren(parentId: string | null, skip: number, take: number) {
        return this.prismaClient.node.findMany({
            where: {
                parentId,
                deletedAt: null,
                trashedAt: null,
            },
            orderBy: [{ type: "asc" }, { name: "asc" }],
            skip,
            take,
            select: {
                id: true,
                name: true,
                type: true,
                parentId: true,
                ownerId: true,
                createdAt: true,
                updatedAt: true,
            },
        });
    }

    public async countChildren(parentId: string | null) {
        return this.prismaClient.node.count({
            where: {
                parentId,
                deletedAt: null,
                trashedAt: null,
            },
        });
    }

    public async findDescendantIdsWithinScope(rootNodeId: string): Promise<string[]> {
        const rows = await this.prismaClient.$queryRaw<PublicScopeDescendantRow[]>`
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
}

export const publicLinksRepository = new PublicLinksRepository(prisma);