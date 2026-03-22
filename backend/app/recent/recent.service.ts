import type { ActivityType } from "./recent.dto";
import { permissionService } from "../common/services/permission.service";
import { recentRepository } from "./recent.repository";
import type { PaginatedRecentDto, RecentActor, RecentFileDto } from "./recent.dto";

export class RecentService {
    /**
     * Returns paginated recent files for the actor, filtered to only accessible nodes.
     * Dashboard callers use listRecentLimited() instead.
     */
    public async listRecent(actor: RecentActor, page: number, limit: number): Promise<PaginatedRecentDto> {
        const skip = (page - 1) * limit;

        const [total, rawItems] = await Promise.all([
            recentRepository.countRecentItems(actor.userId),
            recentRepository.findRecentItems(actor.userId, skip, limit),
        ]);

        // Re-check access in case shares were revoked after the file was accessed.
        // This is an in-memory pass; the raw DB query already excludes deleted/trashed nodes.
        const nodeIdsToVerify = rawItems.map(row => row.node.id);
        const accessMap = await permissionService.resolveMultipleNodeAccess(actor, nodeIdsToVerify);

        const items: RecentFileDto[] = rawItems
            .filter((row) => permissionService.canRead(accessMap[row.node.id] ?? "NONE"))
            .map((row) => ({
                ...row.node,
                activityType: row.activityType,
                lastAccessedAt: row.lastAccessedAt,
            }));

        return {
            items,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit) || 1,
        };
    }

    /**
     * Records a file access event. Must only be called for FILE-type nodes.
     * Uses upsert so repeated events update the same row rather than creating duplicates.
     * This method is intended as a best-effort call from storage service hooks.
     */
    public async recordActivity(userId: string, nodeId: string, activityType: ActivityType): Promise<void> {
        await recentRepository.upsertRecentActivity(userId, nodeId, activityType);
    }
}

export const recentService = new RecentService();
