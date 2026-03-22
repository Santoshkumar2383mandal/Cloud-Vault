import { AppError } from "../common/errors/app-error";
import { permissionService } from "../common/services/permission.service";
import { starredRepository } from "./starred.repository";
import type { PaginatedStarredDto, StarActor, StarredNodeDto, StarStatusDto } from "./starred.dto";

export class StarredService {
    public async listStarred(
        actor: StarActor,
        page: number,
        limit: number
    ): Promise<PaginatedStarredDto> {
        const skip = (page - 1) * limit;

        const [total, rawItems] = await Promise.all([
            starredRepository.countStarredItems(actor.userId),
            starredRepository.findStarredItems(actor.userId, skip, limit),
        ]);

        // Filter out items where the actor no longer has access (e.g. a share was revoked).
        // We intentionally do this in-memory after a DB query to avoid expensive SQL joins.
        // The count may be slightly off when items become inaccessible, but this is acceptable.
        const nodeIdsToVerify = rawItems.map(row => row.node.id);
        const accessMap = await permissionService.resolveMultipleNodeAccess(actor, nodeIdsToVerify);

        const items: StarredNodeDto[] = rawItems
            .filter((row) => permissionService.canRead(accessMap[row.node.id] ?? "NONE"))
            .map((row) => ({
                ...row.node,
                starredAt: row.createdAt,
            }));

        return {
            items,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit) || 1,
        };
    }

    public async starNode(actor: StarActor, nodeId: string): Promise<StarStatusDto> {
        // Verify node exists and actor has at least view access before starring
        const level = await permissionService.resolveNodeAccess(actor, nodeId);

        if (!permissionService.canRead(level)) {
            throw new AppError("You do not have permission to star this item", 403, "FORBIDDEN");
        }

        await starredRepository.starNode(actor.userId, nodeId);

        return { nodeId, isStarred: true };
    }

    public async unstarNode(actor: StarActor, nodeId: string): Promise<StarStatusDto> {
        await starredRepository.unstarNode(actor.userId, nodeId);
        return { nodeId, isStarred: false };
    }

    public async getStarStatus(actor: StarActor, nodeId: string): Promise<StarStatusDto> {
        const existing = await starredRepository.findStarredItem(actor.userId, nodeId);
        return { nodeId, isStarred: Boolean(existing) };
    }
}

export const starredService = new StarredService();
