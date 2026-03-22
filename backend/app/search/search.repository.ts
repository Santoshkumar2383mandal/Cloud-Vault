import type { Prisma, PrismaClient } from "@prisma/client";
import type { SearchQueryDto } from "./search.dto";
import prisma from "../common/lib/prisma";

export class SearchRepository {
    constructor(private readonly prismaClient: PrismaClient) { }

    /**
     * Builds the WHERE clause for search queries.
     *
     * When `isAdmin` is false (regular user), we scope the base result to nodes the user
     * can see at the DB level: either they own it, or they have a direct share on it.
     * Inherited shares (access via a shared ancestor folder) are handled by the
     * permission service after the DB query — they are a small minority of results.
     *
     * This approach allows correct DB-level COUNT and skip/take pagination without
     * fetching all IDs upfront.
     */
    private buildWhereClause(
        params: SearchQueryDto,
        actorUserId: string,
        isAdmin: boolean
    ): Prisma.NodeWhereInput {
        // Base access condition: admin sees everything; users see owned or directly shared nodes.
        const accessCondition: Prisma.NodeWhereInput = isAdmin
            ? {}
            : {
                OR: [
                    { ownerId: actorUserId },
                    {
                        shares: {
                            some: {
                                sharedWithUserId: actorUserId,
                                node: { deletedAt: null, trashedAt: null },
                            },
                        },
                    },
                ],
            };

        return {
            deletedAt: null,
            trashedAt: null,
            ...accessCondition,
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
            ...(params.ownership === "MINE"
                ? {
                    ownerId: actorUserId,
                }
                : {}),
            ...(params.ownership === "NOT_MINE"
                ? {
                    ownerId: {
                        not: actorUserId,
                    },
                }
                : {}),
            ...(params.sharedStatus === "SHARED_BY_ME"
                ? {
                    shares: {
                        some: {
                            sharedByUserId: actorUserId,
                        },
                    },
                }
                : {}),
            ...(params.sharedStatus === "PUBLIC_LINKED"
                ? {
                    publicLinks: {
                        some: {
                            isActive: true,
                            createdByUserId: actorUserId,
                        },
                    },
                }
                : {}),
        };
    }

    public async findCandidates(
        params: SearchQueryDto,
        actorUserId: string,
        isAdmin: boolean,
        skip: number,
        take: number
    ) {
        const where = this.buildWhereClause(params, actorUserId, isAdmin);

        return this.prismaClient.node.findMany({
            where,
            orderBy: [{ updatedAt: "desc" }],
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
                deletedAt: true,
                trashedAt: true,
                mimeType: true,
                size: true,
                extension: true,
            },
        });
    }

    public async countCandidates(
        params: SearchQueryDto,
        actorUserId: string,
        isAdmin: boolean
    ): Promise<number> {
        const where = this.buildWhereClause(params, actorUserId, isAdmin);
        return this.prismaClient.node.count({ where });
    }
}

export const searchRepository = new SearchRepository(prisma);
