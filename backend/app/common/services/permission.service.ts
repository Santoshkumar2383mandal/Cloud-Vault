import { Prisma, type PrismaClient } from "@prisma/client";
import type { StorageActor, StorageNodeAccessLevel } from "../types/storage.types";
import prisma from "../lib/prisma";

type PermissionAncestorRow = {
    requestedNodeId: string;
    ancestorNodeId: string;
    ancestorOwnerId: string;
    depth: number;
};

type UserShareRow = {
    nodeId: string;
    permission: "VIEW" | "EDIT";
};

class PermissionService {
    constructor(private readonly prismaClient: PrismaClient) {}

    public canRead(accessLevel: StorageNodeAccessLevel): boolean {
        return accessLevel === "OWNER" || accessLevel === "EDIT" || accessLevel === "VIEW";
    }

    public canEdit(accessLevel: StorageNodeAccessLevel): boolean {
        return accessLevel === "OWNER" || accessLevel === "EDIT";
    }

    public async resolveNodeAccess(
        actor: StorageActor,
        nodeId: string
    ): Promise<StorageNodeAccessLevel> {
        const result = await this.resolveMultipleNodeAccess(actor, [nodeId]);
        return result[nodeId] ?? "NONE";
    }

    public async resolveMultipleNodeAccess(
        actor: StorageActor,
        nodeIds: string[]
    ): Promise<Record<string, StorageNodeAccessLevel>> {
        const result: Record<string, StorageNodeAccessLevel> = {};
        
        const uniqueIds = Array.from(new Set(nodeIds));
        
        if (uniqueIds.length === 0) {
            return result;
        }

        for (const id of uniqueIds) {
            result[id] = "NONE";
        }

        const nodes = await this.prismaClient.node.findMany({
            where: {
                id: { in: uniqueIds },
                deletedAt: null,
                trashedAt: null,
            },
            select: {
                id: true,
                ownerId: true,
            },
        });

        const nodesNeedingInheritanceCheck: string[] = [];

        for (const node of nodes) {
            if (actor.role === "ADMIN" || node.ownerId === actor.userId) {
                result[node.id] = "OWNER";
            } else {
                nodesNeedingInheritanceCheck.push(node.id);
            }
        }

        if (nodesNeedingInheritanceCheck.length === 0) {
            return result;
        }

        const ancestorRows = await this.prismaClient.$queryRaw<PermissionAncestorRow[]>`
            WITH RECURSIVE ancestor_chain AS (
                SELECT
                    n.id AS "requestedNodeId",
                    n.id AS "ancestorNodeId",
                    n."ownerId" AS "ancestorOwnerId",
                    0::int AS depth,
                    n."parentId" AS "parentId"
                FROM "nodes" n
                WHERE n.id IN (${Prisma.join(nodesNeedingInheritanceCheck)})
                  AND n."deletedAt" IS NULL
                  AND n."trashedAt" IS NULL

                UNION ALL

                SELECT
                    ac."requestedNodeId",
                    parent.id AS "ancestorNodeId",
                    parent."ownerId" AS "ancestorOwnerId",
                    (ac.depth + 1)::int AS depth,
                    parent."parentId" AS "parentId"
                FROM "nodes" parent
                INNER JOIN ancestor_chain ac ON parent.id = ac."parentId"
                WHERE parent."deletedAt" IS NULL
                  AND parent."trashedAt" IS NULL
            )
            SELECT "requestedNodeId", "ancestorNodeId", "ancestorOwnerId", depth
            FROM ancestor_chain;
        `;

        if (ancestorRows.length === 0) {
            return result;
        }

        // Group ancestor rows by requestedNodeId once to avoid repeated O(n) filter calls
        const ancestorsByNodeId = new Map<string, PermissionAncestorRow[]>();
        for (const row of ancestorRows) {
            const list = ancestorsByNodeId.get(row.requestedNodeId) ?? [];
            list.push(row);
            ancestorsByNodeId.set(row.requestedNodeId, list);
        }

        const nodesNeedingShareCheck: string[] = [];

        for (const requestedNodeId of nodesNeedingInheritanceCheck) {
            const nodeAncestors = ancestorsByNodeId.get(requestedNodeId) ?? [];
            const isAncestorOwner = nodeAncestors.some(r => r.ancestorOwnerId === actor.userId);

            if (isAncestorOwner) {
                result[requestedNodeId] = "OWNER";
            } else {
                nodesNeedingShareCheck.push(requestedNodeId);
            }
        }

        if (nodesNeedingShareCheck.length === 0) {
            return result;
        }

        // Only fetch shares for ancestors of nodes that still need checking
        const relevantAncestorIds = Array.from(new Set(
            nodesNeedingShareCheck.flatMap(nodeId =>
                (ancestorsByNodeId.get(nodeId) ?? []).map(r => r.ancestorNodeId)
            )
        ));

        const shares = await this.prismaClient.share.findMany({
            where: {
                sharedWithUserId: actor.userId,
                nodeId: {
                    in: relevantAncestorIds,
                },
                node: {
                    deletedAt: null,
                    trashedAt: null,
                },
            },
            select: {
                nodeId: true,
                permission: true,
            },
        });

        if (shares.length === 0) {
            return result;
        }

        const shareMap = new Map<string, UserShareRow["permission"]>(
            shares.map((share) => [share.nodeId, share.permission])
        );

        for (const requestedNodeId of nodesNeedingShareCheck) {
            // Re-use pre-grouped map instead of re-filtering the full array
            const nodeAncestors = ancestorsByNodeId.get(requestedNodeId) ?? [];

            const nearestMatch = nodeAncestors
                .slice()
                .sort((left, right) => left.depth - right.depth)
                .find((row) => shareMap.has(row.ancestorNodeId));

            if (nearestMatch) {
                result[requestedNodeId] = shareMap.get(nearestMatch.ancestorNodeId) === "EDIT" ? "EDIT" : "VIEW";
            }
        }

        return result;
    }
}

export const permissionService = new PermissionService(prisma);