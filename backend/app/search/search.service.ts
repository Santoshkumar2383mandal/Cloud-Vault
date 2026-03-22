import { permissionService } from "../common/services/permission.service";
import type { StorageActor } from "../common/types/storage.types";
import type { SearchQueryDto } from "./search.dto";
import { searchRepository } from "./search.repository";

export class SearchService {
    public async searchNodes(params: SearchQueryDto, actor: StorageActor) {
        const isAdmin = actor.role === "ADMIN";
        const skip = (params.page - 1) * params.limit;

        // DB-level count + paginated fetch in parallel.
        // The WHERE clause already scopes by user access (owner OR direct share)
        // so both the count and items are user-scoped at the DB level.
        const [total, candidates] = await Promise.all([
            searchRepository.countCandidates(params, actor.userId, isAdmin),
            searchRepository.findCandidates(params, actor.userId, isAdmin, skip, params.limit),
        ]);

        // Filter out trashed/deleted and collect IDs for a batched permission check.
        // This handles the edge case of inherited shares (access via shared ancestor folder)
        // that could not be expressed efficiently in the WHERE clause.
        const validCandidates = candidates.filter(node => !node.deletedAt && !node.trashedAt);
        const nodeIds = validCandidates.map(node => node.id);

        const accessMap = await permissionService.resolveMultipleNodeAccess(
            { userId: actor.userId, role: actor.role },
            nodeIds
        );

        type Candidate = typeof validCandidates[number];

        const items = validCandidates
            .filter((node: Candidate) => {
                const level = accessMap[node.id] ?? "NONE";
                if (level === "NONE") return false;
                // Exclude owned nodes from SHARED_WITH_ME filter
                if (params.sharedStatus === "SHARED_WITH_ME" && node.ownerId === actor.userId) return false;
                return true;
            })
            .map((node: Candidate) => ({
                ...node,
                accessLevel: accessMap[node.id] ?? "NONE",
            }));

        return {
            items,
            total,
            page: params.page,
            limit: params.limit,
            totalPages: Math.ceil(total / params.limit) || 1,
        };
    }
}

export const searchService = new SearchService();
