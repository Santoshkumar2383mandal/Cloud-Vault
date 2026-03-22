import crypto from "crypto";
import { v2 as cloudinaryV2 } from "cloudinary";
import { AppError } from "../common/errors/app-error";
import { publicLinksRepository } from "./public-links.repository";

export class PublicLinksService {
    private buildSignedFileAccessUrl(publicId: string, resourceType: string): string {
        return cloudinaryV2.utils.private_download_url(publicId, "", {
            resource_type: resourceType,
            type: "upload",
            expires_at: Math.floor(Date.now() / 1000) + 60 * 10,
        });
    }

    private async resolveActivePublicLink(token: string) {
        const link = await publicLinksRepository.findPublicLinkByToken(token);

        if (!link || !link.isActive) {
            throw new AppError("Public link not found", 404, "PUBLIC_LINK_NOT_FOUND");
        }

        if (link.expiresAt && link.expiresAt.getTime() <= Date.now()) {
            throw new AppError("Public link has expired", 410, "PUBLIC_LINK_EXPIRED");
        }

        if (!link.node || link.node.deletedAt || link.node.trashedAt) {
            throw new AppError("This item is no longer available", 404, "PUBLIC_LINK_TARGET_UNAVAILABLE");
        }

        return link;
    }

    private assertAdminOrOwner(actor: { userId: string; role: "ADMIN" | "USER" }, node: { ownerId: string }) {
        if (actor.role !== "ADMIN" && actor.userId !== node.ownerId) {
            throw new AppError("Only the owner or an admin can manage public links", 403, "FORBIDDEN");
        }
    }

    public async createPublicLink(actor: { userId: string; role: "ADMIN" | "USER" }, payload: {
        nodeId: string;
        expiresAt?: Date | null;
    }) {

        const node = await publicLinksRepository.findNodeById(payload.nodeId);

        if (!node || node.deletedAt || node.trashedAt) {
            throw new AppError("Node not found", 404, "NODE_NOT_FOUND");
        }

        this.assertAdminOrOwner(actor, node);

        const token = crypto.randomBytes(32).toString("hex");

        return publicLinksRepository.createPublicLink({
            nodeId: payload.nodeId,
            token,
            createdByUserId: actor.userId,
            expiresAt: payload.expiresAt ?? null,
        });
    }

    public async listPublicLinksForNode(actor: { userId: string; role: "ADMIN" | "USER" }, nodeId: string, page: number, limit: number) {

        const node = await publicLinksRepository.findNodeById(nodeId);

        if (!node || node.deletedAt || node.trashedAt) {
            throw new AppError("Node not found", 404, "NODE_NOT_FOUND");
        }

        this.assertAdminOrOwner(actor, node);

        const skip = (page - 1) * limit;

        const [items, total] = await Promise.all([
            publicLinksRepository.findPublicLinksByNodeId(nodeId, skip, limit),
            publicLinksRepository.countPublicLinksByNodeId(nodeId),
        ]);

        return {
            items,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit) || 1,
        };
    }

    public async revokePublicLink(actor: { userId: string; role: "ADMIN" | "USER" }, linkId: string) {
        const link = await publicLinksRepository.findPublicLinkById(linkId);

        if (!link || !link.node || link.node.deletedAt || link.node.trashedAt) {
            throw new AppError("Public link not found", 404, "PUBLIC_LINK_NOT_FOUND");
        }

        this.assertAdminOrOwner(actor, link.node);

        return publicLinksRepository.revokePublicLink(linkId);
    }

    public async deletePublicLink(actor: { userId: string; role: "ADMIN" | "USER" }, linkId: string) {
        const link = await publicLinksRepository.findPublicLinkById(linkId);

        if (!link || !link.node || link.node.deletedAt || link.node.trashedAt) {
            throw new AppError("Public link not found", 404, "PUBLIC_LINK_NOT_FOUND");
        }

        this.assertAdminOrOwner(actor, link.node);

        return publicLinksRepository.deletePublicLink(linkId);
    }

    public async publicGetNodeByToken(token: string, targetNodeId?: string) {
        const { node: rootNode } = await this.resolveActivePublicLink(token);
        const currentNodeId = targetNodeId ?? rootNode.id;

        const chain = await publicLinksRepository.findAncestorChainFromNodeId(currentNodeId);

        if (chain.length === 0) {
            throw new AppError("Node not found", 404, "NODE_NOT_FOUND");
        }

        const inScope = chain.some((row) => row.id === rootNode.id);

        if (!inScope) {
            throw new AppError("Access denied: Node is outside the public share scope", 403, "FORBIDDEN_SCOPE");
        }

        const node = await publicLinksRepository.findNodeById(currentNodeId);

        if (!node || node.deletedAt || node.trashedAt) {
            throw new AppError("This item is no longer available", 404, "PUBLIC_LINK_TARGET_UNAVAILABLE");
        }

        return node;
    }

    public async publicGetBreadcrumbsByToken(token: string, targetNodeId?: string) {
        const { node: rootNode } = await this.resolveActivePublicLink(token);
        const currentNodeId = targetNodeId ?? rootNode.id;

        const chain = await publicLinksRepository.findAncestorChainFromNodeId(currentNodeId);

        if (chain.length === 0) {
            throw new AppError("Node not found", 404, "NODE_NOT_FOUND");
        }

        const inScope = chain.some((row) => row.id === rootNode.id);

        if (!inScope) {
            throw new AppError("Access denied: Node is outside the public share scope", 403, "FORBIDDEN_SCOPE");
        }

        return {
            items: chain.map((row) => ({
                id: row.id,
                name: row.name,
                type: row.type,
            })),
        };
    }

    public async publicListChildrenByToken(
        token: string,
        targetNodeId: string | undefined,
        page: number,
        limit: number
    ) {
        const { node: rootNode } = await this.resolveActivePublicLink(token);
        const currentNodeId = targetNodeId ?? rootNode.id;

        const currentNode = await this.publicGetNodeByToken(token, currentNodeId);

        if (currentNode.type !== "FOLDER") {
            throw new AppError("Children can only be listed for folders", 400, "INVALID_PUBLIC_FOLDER_NODE");
        }

        const skip = (page - 1) * limit;

        const [items, total] = await Promise.all([
            publicLinksRepository.findChildren(currentNode.id, skip, limit),
            publicLinksRepository.countChildren(currentNode.id),
        ]);

        return {
            items,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit) || 1,
        };
    }

    public async publicGetFileAccessUrlByToken(token: string) {
        const { node } = await this.resolveActivePublicLink(token);

        if (node.type !== "FILE") {
            throw new AppError("Public link does not point to a file", 400, "INVALID_PUBLIC_FILE_NODE");
        }

        if (!node.cloudinaryPublicId || !node.cloudinaryResourceType) {
            throw new AppError("File storage metadata is missing", 500, "FILE_STORAGE_METADATA_MISSING");
        }

        return {
            url: this.buildSignedFileAccessUrl(node.cloudinaryPublicId, node.cloudinaryResourceType),
        };
    }

    public async publicGetDescendantFileAccessUrl(token: string, nodeId: string) {
        const { node: rootNode } = await this.resolveActivePublicLink(token);

        if (rootNode.type !== "FOLDER") {
            throw new AppError("This public link does not allow folder browsing", 400, "INVALID_PUBLIC_FOLDER_SCOPE");
        }

        const allowedNodeIds = await publicLinksRepository.findDescendantIdsWithinScope(rootNode.id);

        if (!allowedNodeIds.includes(nodeId)) {
            throw new AppError("Access denied: Node is outside the public share scope", 403, "FORBIDDEN_SCOPE");
        }

        const node = await publicLinksRepository.findNodeById(nodeId);

        if (!node || node.deletedAt || node.trashedAt) {
            throw new AppError("This item is no longer available", 404, "PUBLIC_LINK_TARGET_UNAVAILABLE");
        }

        if (node.type !== "FILE") {
            throw new AppError("Access URL can only be generated for files", 400, "INVALID_PUBLIC_FILE_NODE");
        }

        if (!node.cloudinaryPublicId || !node.cloudinaryResourceType) {
            throw new AppError("File storage metadata is missing", 500, "FILE_STORAGE_METADATA_MISSING");
        }

        return {
            url: this.buildSignedFileAccessUrl(node.cloudinaryPublicId, node.cloudinaryResourceType),
        };
    }
}

export const publicLinksService = new PublicLinksService();