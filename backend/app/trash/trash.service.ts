import { cloudinary } from "../common/lib/cloudinary";
import { AppError } from "../common/errors/app-error";
import { trashRepository } from "./trash.repository";
import { fileVersionRepository } from "../file-versions/file-versions.repository";
import type {
    EmptyTrashResultDto,
    ListTrashQueryDto,
    PaginatedTrashListDto,
    RestoreAllTrashResultDto,
    RestoreTrashResultDto,
    TrashActor,
} from "./trash.dto";

/** Maximum number of concurrent restore transactions during a Restore-All operation. */
const RESTORE_ALL_CONCURRENCY = 5;

/**
 * Lightweight semaphore — limits how many async tasks run simultaneously.
 * Avoids an external dependency while providing proper concurrency control.
 */
function createSemaphore(concurrency: number) {
    let active = 0;
    const queue: Array<() => void> = [];

    return function withSemaphore<T>(fn: () => Promise<T>): Promise<T> {
        return new Promise<T>((resolve, reject) => {
            const attempt = () => {
                if (active >= concurrency) {
                    queue.push(attempt);
                    return;
                }
                active++;
                fn()
                    .then(resolve, reject)
                    .finally(() => {
                        active--;
                        if (queue.length > 0) {
                            (queue.shift() as () => void)();
                        }
                    });
            };
            attempt();
        });
    };
}

type RestoreCandidate = {
    id: string;
    name: string;
    originalParentId: string | null;
    deletedAt: Date | null;
    trashedAt: Date | null;
    ownerId: string;
    depth: number;
};

type PurgeCandidateNode = {
    id: string;
    type: "FILE" | "FOLDER";
    cloudinaryPublicId: string | null;
    cloudinaryResourceType: string | null;
};

export class TrashService {
    public async listTrash(
        actor: TrashActor,
        query: ListTrashQueryDto
    ): Promise<PaginatedTrashListDto> {
        const skip = (query.page - 1) * query.limit;

        const [total, items] = await Promise.all([
            trashRepository.countTrashItems({
                ownerId: actor.userId,
                q: query.q,
                type: query.type,
            }),
            trashRepository.findTrashItems({
                ownerId: actor.userId,
                skip,
                take: query.limit,
                q: query.q,
                sortBy: query.sortBy,
                sortOrder: query.sortOrder,
                type: query.type,
            }),
        ]);

        return {
            items: items.map((item) => ({
                ...item,
                trashedAt: item.trashedAt as Date,
            })),
            total,
            page: query.page,
            limit: query.limit,
            totalPages: Math.ceil(total / query.limit) || 1,
        };
    }

    private async restoreNodeInternal(actor: TrashActor, nodeId: string): Promise<RestoreTrashResultDto> {
        const targetNode = await trashRepository.findTrashedNodeById(nodeId);

        if (!targetNode || targetNode.deletedAt) {
            throw new AppError("Trash item not found", 404, "TRASH_ITEM_NOT_FOUND");
        }

        if (!targetNode.trashedAt) {
            throw new AppError("This item is not in trash", 400, "ITEM_NOT_IN_TRASH");
        }

        // Trash ownership rule: A trashed node must belong to exactly one owner's trash scope.
        // ownerId on Node remains the source of truth for which trash bucket the item belongs to.
        // trashedByUserId is only auditing info (who triggered the trash).
        // We never restore a user-owned item into another user's or admin's drive.
        const canRestore = targetNode.ownerId === actor.userId;

        if (!canRestore) {
            throw new AppError("You do not have permission to restore this item", 403, "FORBIDDEN");
        }

        const ancestorChain = await trashRepository.findRestoreAncestorChain(targetNode.id);

        if (ancestorChain.length === 0) {
            throw new AppError("Trash item not found", 404, "TRASH_ITEM_NOT_FOUND");
        }

        const ownedChain = ancestorChain.filter((node) => node.ownerId === targetNode.ownerId);

        const restoreCandidates = ownedChain.filter(
            (node) => node.deletedAt === null && node.trashedAt !== null
        ) as RestoreCandidate[];

        const activeAncestor = ownedChain.find(
            (node) => node.deletedAt === null && node.trashedAt === null
        );

        // If original parent is permanently deleted, we fall back to the highest active ancestor.
        // If no active ancestor is found in this owner's chain, restore falls back to the owner's root (parentId = null).
        const fallbackParentId = activeAncestor ? activeAncestor.id : null;

        const sortedRestoreCandidates = [...restoreCandidates].sort(
            (left, right) => right.depth - left.depth
        );

        const restoredNodeIds: string[] = [];
        const targetSubtreeNodes =
            targetNode.type === "FOLDER"
                ? await trashRepository.findTrashedSubtrees([targetNode.id])
                : [];

        await trashRepository.runInTransaction(async (tx) => {
            const transactionRepository = trashRepository.getTransactionRepository(tx);
            const restoredParentMap = new Map<string, string | null>();

            for (const candidate of sortedRestoreCandidates) {
                let restoreParentId: string | null = null;

                if (!candidate.originalParentId) {
                    restoreParentId = null;
                } else if (restoredParentMap.has(candidate.originalParentId)) {
                    restoreParentId = restoredParentMap.get(candidate.originalParentId) ?? null;
                } else {
                    const originalParent = await transactionRepository.findNodeById(candidate.originalParentId);

                    if (!originalParent || originalParent.deletedAt) {
                        restoreParentId = null;
                    } else if (originalParent.trashedAt) {
                        restoreParentId = fallbackParentId;
                    } else {
                        restoreParentId = originalParent.id;
                    }
                }

                const siblingConflict = await transactionRepository.isActiveSiblingNameTaken({
                    parentId: restoreParentId,
                    name: candidate.name,
                    excludeNodeId: candidate.id,
                });

                if (siblingConflict) {
                    throw new AppError(
                        `Cannot restore "${candidate.name}" because an active item with the same name already exists in the target location`,
                        409,
                        "RESTORE_NAME_CONFLICT"
                    );
                }

                await transactionRepository.restoreNode({
                    nodeId: candidate.id,
                    parentId: restoreParentId,
                });

                restoredParentMap.set(candidate.id, candidate.id);
                restoredNodeIds.push(candidate.id);
            }

            if (targetNode.type === "FOLDER") {
                const descendantNodeIds = targetSubtreeNodes
                    .map((node) => node.id)
                    .filter((id) => !restoredNodeIds.includes(id));

                await transactionRepository.clearTrashForNodeIds(descendantNodeIds);
                restoredNodeIds.push(...descendantNodeIds);
            }
        });

        const restoredTarget = await trashRepository.findNodeById(targetNode.id);

        return {
            restoredNodeIds: Array.from(new Set(restoredNodeIds)),
            item: restoredTarget,
        };
    }

    public async restoreNode(actor: TrashActor, nodeId: string): Promise<RestoreTrashResultDto> {
        return this.restoreNodeInternal(actor, nodeId);
    }

    public async restoreAll(actor: TrashActor): Promise<RestoreAllTrashResultDto> {
        // Restore All must only process the current actor's trash items.
        // This query is inherently owner-scoped to `actor.userId`.
        const topLevelNodes = await trashRepository.findTopLevelTrashedNodesForOwner(actor.userId);

        const restoredRootNodeIds: string[] = [];
        const restoredNodeIds = new Set<string>();

        // Cap concurrent DB transactions to avoid exhausting the connection pool
        // when the user has a large number of top-level trashed items.
        const limit = createSemaphore(RESTORE_ALL_CONCURRENCY);
        const results = await Promise.all(
            topLevelNodes.map((node) => limit(() => this.restoreNodeInternal(actor, node.id)))
        );

        for (let i = 0; i < topLevelNodes.length; i++) {
            restoredRootNodeIds.push(topLevelNodes[i].id);
            results[i].restoredNodeIds.forEach((restoredNodeId) => restoredNodeIds.add(restoredNodeId));
        }

        return {
            restoredRootNodeIds,
            restoredNodeIds: Array.from(restoredNodeIds),
        };
    }

    private async deleteCloudinaryAssets(nodes: PurgeCandidateNode[]) {
        const promises = nodes.map(async (node) => {
            if (node.type !== "FILE") {
                return;
            }

            if (!node.cloudinaryPublicId || !node.cloudinaryResourceType) {
                return;
            }

            try {
                await cloudinary.uploader.destroy(node.cloudinaryPublicId, {
                    resource_type: node.cloudinaryResourceType,
                    type: "upload",
                });
            } catch {
                return;
            }
        });

        await Promise.all(promises);
    }

    private async purgeSubtrees(rootNodeIds: string[]): Promise<string[]> {
        if (rootNodeIds.length === 0) {
            return [];
        }

        const subtreeNodes = await trashRepository.findTrashedSubtrees(rootNodeIds);

        if (subtreeNodes.length === 0) {
            return [];
        }

        const purgeCandidates = subtreeNodes.filter(
            (node) => node.deletedAt === null
        ) as PurgeCandidateNode[];

        const nodeIds = purgeCandidates.map((node) => node.id);
        const fileNodeIds = purgeCandidates.filter((n) => n.type === "FILE").map((n) => n.id);
        const deletedAt = new Date();

        // Collect ALL FileVersion Cloudinary assets for files in this subtree.
        // This ensures we clean up every historical version, not just the latest.
        const allFileVersions = await fileVersionRepository.findVersionsByNodeIds(fileNodeIds);

        // Delete Cloudinary assets concurrently for every version of every file being purged.
        await Promise.all(
            allFileVersions.map(async (version) => {
                if (!version.cloudinaryPublicId || !version.cloudinaryResourceType) return;
                try {
                    await cloudinary.uploader.destroy(version.cloudinaryPublicId, {
                        resource_type: version.cloudinaryResourceType,
                        type: "upload",
                    });
                } catch {
                    // Best-effort: log but don't block purge if a single asset fails.
                    console.error(`[trash] Failed to delete Cloudinary asset ${version.cloudinaryPublicId}`);
                }
            })
        );

        // Also delete the Node's own cached Cloudinary asset (may overlap with versions,
        // but destroy is idempotent, so this handles edge cases safely).
        await this.deleteCloudinaryAssets(purgeCandidates);

        await trashRepository.runInTransaction(async (tx) => {
            const transactionRepository = trashRepository.getTransactionRepository(tx);

            // Delete all FileVersion DB records for these files within the transaction.
            await fileVersionRepository.deleteVersionsByNodeIds(fileNodeIds);

            await transactionRepository.deactivatePublicLinksForNodeIds(nodeIds);
            await transactionRepository.deleteSharesForNodeIds(nodeIds);
            await transactionRepository.markNodeIdsAsDeleted(nodeIds, deletedAt);
        });

        return nodeIds;
    }

    public async emptyTrash(actor: TrashActor): Promise<EmptyTrashResultDto> {
        // Empty Trash must purge only the current actor's trashed nodes (owner-scoped).
        const topLevelNodes = await trashRepository.findTopLevelTrashedNodesForOwner(actor.userId);

        const purgedRootNodeIds = topLevelNodes.map((node) => node.id);
        const purgedNodeIdsArray = await this.purgeSubtrees(purgedRootNodeIds);

        return {
            purgedRootNodeIds,
            purgedNodeIds: purgedNodeIdsArray,
        };
    }

    public async autoPurgeExpiredItems(): Promise<{ purgedRootNodeIds: string[]; purgedNodeIds: string[] }> {
        // Auto-purge cron processes all users globally, but it finds nodes via `findTopLevelExpiredTrashedNodes`,
        // and its subtree purge respects the trash ownership constraints.
        const expiredTopLevelNodes = await trashRepository.findTopLevelExpiredTrashedNodes(new Date());

        const purgedRootNodeIds = expiredTopLevelNodes.map((node) => node.id);
        const purgedNodeIdsArray = await this.purgeSubtrees(purgedRootNodeIds);

        return {
            purgedRootNodeIds,
            purgedNodeIds: purgedNodeIdsArray,
        };
    }
}

export const trashService = new TrashService();