import { sharingRepository } from "../sharing/sharing.repository";
import { starredRepository } from "../starred/starred.repository";
import { recentRepository } from "../recent/recent.repository";
import { permissionService } from "../common/services/permission.service";
import type {
    DashboardActor,
    DashboardResponseDto,
    DashboardSharedItemDto,
} from "./dashboard.dto";

// Dashboard limits: these are intentionally small slices for quick-load performance.
// Full listings are available via /api/v1/starred, /api/v1/recent, and /api/shares endpoints.
const DASHBOARD_STARRED_LIMIT = 10;
const DASHBOARD_RECENT_LIMIT = 10;
const DASHBOARD_SHARED_LIMIT = 5;

type RawStarredItem = Awaited<ReturnType<typeof starredRepository.findRecentlyStarredItems>>[number];
type RawRecentItem = Awaited<ReturnType<typeof recentRepository.findRecentItemsLimited>>[number];

export class DashboardService {
    public async getDashboard(actor: DashboardActor): Promise<DashboardResponseDto> {
        const [rawStarred, rawRecent, rawShared] = await Promise.all([
            starredRepository.findRecentlyStarredItems(actor.userId, DASHBOARD_STARRED_LIMIT),
            recentRepository.findRecentItemsLimited(actor.userId, DASHBOARD_RECENT_LIMIT),
            sharingRepository.findNodesSharedWithUser(actor.userId, 0, DASHBOARD_SHARED_LIMIT),
        ]);

        // Re-verify access for all starred and recent items in a single batched operation.
        // This eliminates N+1 database queries by retrieving a single Map of permissions.
        const nodeIdsToVerify = [
            ...rawStarred.map((row: RawStarredItem) => row.node.id),
            ...rawRecent.map((row: RawRecentItem) => row.node.id)
        ];

        const accessMap = await permissionService.resolveMultipleNodeAccess(actor, nodeIdsToVerify);

        const starred = rawStarred
            .filter((row: RawStarredItem) => permissionService.canRead(accessMap[row.node.id] ?? "NONE"))
            .map((row: RawStarredItem) => ({
                ...row.node,
                starredAt: row.createdAt,
            }));

        const recentFiles = rawRecent
            .filter((row: RawRecentItem) => permissionService.canRead(accessMap[row.node.id] ?? "NONE"))
            .map((row: RawRecentItem) => ({
                ...row.node,
                activityType: row.activityType,
                lastAccessedAt: row.lastAccessedAt,
            }));

        // Limit shared-with-me to dashboard slice. The full list already excludes trashed/deleted
        // nodes (see sharing.repository.ts findNodesSharedWithUser).
        const sharedWithMe: DashboardSharedItemDto[] = rawShared
            .slice(0, DASHBOARD_SHARED_LIMIT)
            .map((share) => ({
                id: share.id,
                nodeId: share.nodeId,
                permission: share.permission,
                sharedAt: share.createdAt,
                isDeleted: !!(share.node.deletedAt || share.node.trashedAt),
                node: {
                    id: share.node.id,
                    name: share.node.name,
                    type: share.node.type,
                    parentId: share.node.parentId,
                    ownerId: share.node.ownerId,
                    mimeType: null,
                    size: null,
                    extension: null,
                    createdAt: share.node.createdAt,
                    updatedAt: share.node.updatedAt,
                },
            }));

        return { starred, recentFiles, sharedWithMe };
    }
}

export const dashboardService = new DashboardService();
