import { AppError } from "../common/errors/app-error";
import { sharingRepository } from "./sharing.repository";
import type { CreateShareDto, ShareMutationActor, UpdateShareDto } from "./sharing.dto";
import { sanitizeEmail } from "../common/helpers/validators";

export class SharingService {
    private assertAdminOrOwner(actor: ShareMutationActor, node: { ownerId: string }) {
        if (actor.role !== "ADMIN" && actor.userId !== node.ownerId) {
            throw new AppError("Only the owner or an admin can manage shares", 403, "FORBIDDEN");
        }
    }

    public async createShare(actor: ShareMutationActor, payload: CreateShareDto) {
        const node = await sharingRepository.findNodeById(payload.nodeId);

        if (!node || node.deletedAt || node.trashedAt) {
            throw new AppError("Node not found", 404, "NODE_NOT_FOUND");
        }

        this.assertAdminOrOwner(actor, node);

        const sanitizedEmail = sanitizeEmail(payload.email);
        const user = await sharingRepository.findUserByEmail(sanitizedEmail);

        if (!user) {
            throw new AppError("User with this email not found", 404, "TARGET_USER_NOT_FOUND");
        }

        if (actor.userId === user.id) {
            throw new AppError("You cannot share a node with yourself", 400, "INVALID_SHARE_TARGET");
        }

        const existingShare = await sharingRepository.findShareByNodeAndUser(
            payload.nodeId,
            user.id
        );

        if (existingShare && !existingShare.node.deletedAt && !existingShare.node.trashedAt) {
            throw new AppError(
                "This node is already shared with the selected user",
                409,
                "SHARE_ALREADY_EXISTS"
            );
        }

        return sharingRepository.createShare({
            nodeId: payload.nodeId,
            sharedByUserId: actor.userId,
            sharedWithUserId: user.id,
            permission: payload.permission,
        });
    }

    public async listSharesForNode(actor: ShareMutationActor, nodeId: string, page: number, limit: number) {
        const node = await sharingRepository.findNodeById(nodeId);

        if (!node || node.deletedAt || node.trashedAt) {
            throw new AppError("Node not found", 404, "NODE_NOT_FOUND");
        }

        this.assertAdminOrOwner(actor, node);

        const skip = (page - 1) * limit;

        const [items, total] = await Promise.all([
            sharingRepository.findSharesByNodeId(nodeId, skip, limit),
            sharingRepository.countSharesByNodeId(nodeId),
        ]);

        return {
            items,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit) || 1,
        };
    }

    public async updateShare(actor: ShareMutationActor, shareId: string, payload: UpdateShareDto) {
        const share = await sharingRepository.findShareById(shareId);

        if (!share || !share.node || share.node.deletedAt || share.node.trashedAt) {
            throw new AppError("Share not found", 404, "SHARE_NOT_FOUND");
        }

        this.assertAdminOrOwner(actor, share.node);

        return sharingRepository.updateSharePermission({
            shareId,
            permission: payload.permission,
        });
    }

    public async deleteShare(actor: ShareMutationActor, shareId: string) {
        const share = await sharingRepository.findShareById(shareId);

        if (!share || !share.node || share.node.deletedAt || share.node.trashedAt) {
            throw new AppError("Share not found", 404, "SHARE_NOT_FOUND");
        }

        this.assertAdminOrOwner(actor, share.node);

        return sharingRepository.deleteShare(shareId);
    }

    public async getSharedWithMe(actor: ShareMutationActor, page = 1, limit = 20) {
        const skip = (page - 1) * limit;

        // Push skip/take into the DB query — repository already supports these params.
        // Count is a separate lightweight query (no joins on node fields).
        const [total, sharedItems] = await Promise.all([
            sharingRepository.countNodesSharedWithUser(actor.userId),
            sharingRepository.findNodesSharedWithUser(actor.userId, skip, limit),
        ]);

        type SharedItemRow = typeof sharedItems[number];

        const items = sharedItems.map((item: SharedItemRow) => ({
            shareId: item.id,
            permission: item.permission,
            nodeId: item.node.id,
            nodeName: item.node.name,
            nodeType: item.node.type,
            ownerId: item.node.ownerId,
            owner: item.sharedByUser ? {
                email: item.sharedByUser.email,
                fullName: item.sharedByUser.fullName,
            } : undefined,
            sharedAt: item.createdAt,
            mimeType: item.node.mimeType,
            size: item.node.size,
            extension: item.node.extension,
            isDeleted: !!(item.node.deletedAt || item.node.trashedAt),
        }));

        return {
            items,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit) || 1,
        };
    }
}

export const sharingService = new SharingService();