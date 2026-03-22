import { PrismaClient } from "@prisma/client";

export class AdminService {
    constructor(private readonly prisma: PrismaClient) { }

    public async getRecentShares(page: number = 1, limit: number = 5) {
        const skip = (page - 1) * limit;

        const [items, total] = await Promise.all([
            this.prisma.share.findMany({
                skip,
                take: limit,
                orderBy: { createdAt: "desc" },
                include: {
                    node: { select: { name: true, type: true } },
                    sharedByUser: { select: { fullName: true, email: true } },
                    sharedWithUser: { select: { fullName: true, email: true } },
                }
            }),
            this.prisma.share.count()
        ]);

        return {
            items,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit) || 1,
        };
    }

    public async getActivityFeed(page: number = 1, limit: number = 10) {
        const skip = (page - 1) * limit;

        const activitiesQuery = this.prisma.$queryRaw<any[]>`
            SELECT 
                'NODE_CREATED' as type,
                'node-' || n.id as id,
                u."fullName" as actor,
                n.name as target,
                NULL as "targetUser",
                n."createdAt" as timestamp
            FROM nodes n
            JOIN users u ON n."ownerId" = u.id

            UNION ALL

            SELECT 
                'SHARE_CREATED' as type,
                'share-' || s.id as id,
                creator."fullName" as actor,
                sn.name as target,
                target_user."fullName" as "targetUser",
                s."createdAt" as timestamp
            FROM shares s
            JOIN users creator ON s."sharedByUserId" = creator.id
            JOIN users target_user ON s."sharedWithUserId" = target_user.id
            JOIN nodes sn ON s."nodeId" = sn.id

            ORDER BY timestamp DESC
            LIMIT ${limit} OFFSET ${skip}
        `;

        const totalQuery = this.prisma.$queryRaw<[{ count: bigint }]>`
            SELECT (
                (SELECT COUNT(*) FROM nodes) + 
                (SELECT COUNT(*) FROM shares)
            ) as count
        `;

        const [activities, totalResult] = await Promise.all([activitiesQuery, totalQuery]);
        const total = Number(totalResult[0]?.count || 0);

        return {
            items: activities,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit) || 1,
        };
    }
}
