import type { PrismaClient } from "@prisma/client";
import type { ActivityType } from "./recent.dto";
import prisma from "../common/lib/prisma";

export class RecentRepository {
    constructor(private readonly prismaClient: PrismaClient) {}

    /**
     * Upsert a recent activity record for a user+file pair.
     * If the record already exists, updates activity type and lastAccessedAt.
     * Only call this for FILE-type nodes (enforced upstream in the service).
     */
    public async upsertRecentActivity(userId: string, nodeId: string, activityType: ActivityType) {
        const now = new Date();
        return this.prismaClient.recentActivity.upsert({
            where: { userId_nodeId: { userId, nodeId } },
            update: {
                activityType,
                lastAccessedAt: now,
            },
            create: {
                userId,
                nodeId,
                activityType,
                lastAccessedAt: now,
            },
        });
    }

    public async countRecentItems(userId: string): Promise<number> {
        return this.prismaClient.recentActivity.count({
            where: {
                userId,
                // Exclude recently-deleted or recently-trashed files from counts
                node: {
                    deletedAt: null,
                    trashedAt: null,
                    type: "FILE",
                },
            },
        });
    }

    public async findRecentItems(userId: string, skip: number, take: number) {
        return this.prismaClient.recentActivity.findMany({
            where: {
                userId,
                // Only return files that are still accessible (not trashed, not deleted)
                node: {
                    deletedAt: null,
                    trashedAt: null,
                    type: "FILE",
                },
            },
            orderBy: { lastAccessedAt: "desc" },
            skip,
            take,
            select: {
                activityType: true,
                lastAccessedAt: true,
                node: {
                    select: {
                        id: true,
                        name: true,
                        type: true,
                        parentId: true,
                        ownerId: true,
                        mimeType: true,
                        size: true,
                        extension: true,
                        createdAt: true,
                        updatedAt: true,
                    },
                },
            },
        });
    }

    /**
     * Dashboard-oriented: returns recent files limited to `limit`, pre-filtered for active nodes.
     */
    public async findRecentItemsLimited(userId: string, limit: number) {
        return this.findRecentItems(userId, 0, limit);
    }
}

export const recentRepository = new RecentRepository(prisma);
