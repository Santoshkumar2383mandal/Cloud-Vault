import type { PrismaClient } from "@prisma/client";
import prisma from "../common/lib/prisma";

export class StarredRepository {
    constructor(private readonly prismaClient: PrismaClient) {}

    public async findStarredItem(userId: string, nodeId: string) {
        return this.prismaClient.starredItem.findUnique({
            where: { userId_nodeId: { userId, nodeId } },
        });
    }

    public async countStarredItems(userId: string): Promise<number> {
        return this.prismaClient.starredItem.count({
            where: {
                userId,
                // Only count items whose node is still active (not trashed, not deleted)
                node: {
                    deletedAt: null,
                    trashedAt: null,
                },
            },
        });
    }

    public async findStarredItems(userId: string, skip: number, take: number) {
        return this.prismaClient.starredItem.findMany({
            where: {
                userId,
                // Exclude trashed and permanently deleted nodes from starred listing
                node: {
                    deletedAt: null,
                    trashedAt: null,
                },
            },
            orderBy: { createdAt: "desc" },
            skip,
            take,
            select: {
                createdAt: true,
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

    public async starNode(userId: string, nodeId: string) {
        return this.prismaClient.starredItem.upsert({
            where: { userId_nodeId: { userId, nodeId } },
            update: {},
            create: { userId, nodeId },
        });
    }

    public async unstarNode(userId: string, nodeId: string) {
        return this.prismaClient.starredItem.deleteMany({
            where: { userId, nodeId },
        });
    }

    /**
     * Quick access: returns the most recently starred active items for dashboard use.
     * Limited to `limit` items.
     */
    public async findRecentlyStarredItems(userId: string, limit: number) {
        return this.prismaClient.starredItem.findMany({
            where: {
                userId,
                node: {
                    deletedAt: null,
                    trashedAt: null,
                },
            },
            orderBy: { createdAt: "desc" },
            take: limit,
            select: {
                createdAt: true,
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
}

export const starredRepository = new StarredRepository(prisma);
