import { v2 as cloudinaryV2 } from "cloudinary";
import { AppError } from "../common/errors/app-error";
import { env } from "../common/config/env";
import { permissionService } from "../common/services/permission.service";
import type { StorageActor } from "../common/types/storage.types";
import prisma from "../common/lib/prisma";
import type {
    CreateFileNodeDto,
    CreateFolderDto,
    GenerateUploadSignatureDto,
    ListChildrenQueryDto,
    PaginatedNodeListDto,
    RenameNodeDto,
} from "./storage.dto";
import { StorageRepository } from "./storage.repository";
import { fileVersionRepository } from "../file-versions/file-versions.repository";

type CloudinaryUploadSignatureResult = {
    timestamp: number;
    signature: string;
    apiKey: string;
    cloudName: string;
    folder: string;
    uploadPreset: string;
};

export class StorageService {
    private readonly storageRepository: StorageRepository;

    constructor() {
        this.storageRepository = new StorageRepository(prisma);
    }

    private buildSignedFileAccessUrl(publicId: string, resourceType: string): string {
        return cloudinaryV2.utils.private_download_url(publicId, "", {
            resource_type: resourceType,
            type: "upload",
            expires_at: Math.floor(Date.now() / 1000) + 60 * 10,
        });
    }

    private async assertFolderExistsForWriteAccess(
        actor: StorageActor,
        parentId: string | null
    ): Promise<void> {
        if (!parentId) {
            return;
        }

        const parentNode = await this.storageRepository.findNodeById(parentId);

        if (!parentNode || parentNode.deletedAt || parentNode.trashedAt) {
            throw new AppError("Parent folder not found", 404, "PARENT_FOLDER_NOT_FOUND");
        }

        if (parentNode.type !== "FOLDER") {
            throw new AppError("Parent must be a folder", 400, "INVALID_PARENT_NODE");
        }

        const accessLevel = await permissionService.resolveNodeAccess(actor, parentId);

        if (!permissionService.canEdit(accessLevel)) {
            throw new AppError(
                "You do not have permission to write into this folder",
                403,
                "FORBIDDEN"
            );
        }
    }

    public async createFolder(actor: StorageActor, payload: CreateFolderDto) {
        await this.assertFolderExistsForWriteAccess(actor, payload.parentId);

        const siblingNameTaken = await this.storageRepository.isSiblingNameTaken({
            parentId: payload.parentId,
            name: payload.name,
        });

        if (siblingNameTaken) {
            throw new AppError(
                "A file or folder with the same name already exists in this location",
                409,
                "SIBLING_NAME_CONFLICT"
            );
        }

        return this.storageRepository.createFolder({
            name: payload.name,
            parentId: payload.parentId,
            ownerId: actor.userId,
        });
    }

    public async getNodeById(actor: StorageActor, nodeId: string) {
        const node = await this.storageRepository.findNodeById(nodeId);

        if (!node || node.deletedAt) {
            throw new AppError("Node not found", 404, "NODE_NOT_FOUND");
        }

        if (node.trashedAt) {
            throw new AppError("This item is no longer available", 404, "NODE_UNAVAILABLE");
        }

        const accessLevel = await permissionService.resolveNodeAccess(actor, nodeId);

        if (!permissionService.canRead(accessLevel)) {
            throw new AppError("You do not have permission to access this node", 403, "FORBIDDEN");
        }

        return {
            ...node,
            accessLevel
        };
    }

    public async getBreadcrumbs(actor: StorageActor, nodeId: string) {
        const node = await this.storageRepository.findNodeById(nodeId);

        if (!node || node.deletedAt) {
            throw new AppError("Node not found", 404, "NODE_NOT_FOUND");
        }

        if (node.trashedAt) {
            throw new AppError("This item is no longer available", 404, "NODE_UNAVAILABLE");
        }

        const accessLevel = await permissionService.resolveNodeAccess(actor, nodeId);

        if (!permissionService.canRead(accessLevel)) {
            throw new AppError("You do not have permission to access this node", 403, "FORBIDDEN");
        }

        const ancestors = await this.storageRepository.findAncestorChain(nodeId);

        return {
            items: ancestors.map((item) => ({
                id: item.id,
                name: item.name,
                type: item.type,
                parentId: item.parentId,
            })),
        };
    }

    public async listChildren(
        actor: StorageActor,
        parentId: string | null,
        query: ListChildrenQueryDto
    ): Promise<PaginatedNodeListDto> {
        let ownerId: string | undefined = undefined;

        if (parentId) {
            const parentNode = await this.storageRepository.findNodeById(parentId);

            if (!parentNode || parentNode.deletedAt) {
                throw new AppError("Folder not found", 404, "FOLDER_NOT_FOUND");
            }

            if (parentNode.trashedAt) {
                throw new AppError("This folder is no longer available", 404, "FOLDER_UNAVAILABLE");
            }

            if (parentNode.type !== "FOLDER") {
                throw new AppError("Children can only be listed for folders", 400, "INVALID_FOLDER_NODE");
            }

            const accessLevel = await permissionService.resolveNodeAccess(actor, parentId);

            if (!permissionService.canRead(accessLevel)) {
                throw new AppError("You do not have permission to access this folder", 403, "FORBIDDEN");
            }
            //  } else if (actor.role !== "ADMIN") {
        } else {
            // At root level: admin in adminView mode sees all files; everyone else sees only their own
            const isAdminBrowsing = actor.role === "ADMIN" && query.adminView === true;
            if (!isAdminBrowsing) {
                ownerId = actor.userId;
            }
        }

        const skip = (query.page - 1) * query.limit;

        const [total, items] = await Promise.all([
            this.storageRepository.countChildren(parentId, ownerId),
            this.storageRepository.findChildren({
                parentId,
                skip,
                take: query.limit,
            }, ownerId),
        ]);

        type StorageChildItem = Awaited<ReturnType<StorageRepository["findChildren"]>>[number];

        const nodeIdsToVerify = items.map((item: StorageChildItem) => item.id);
        const accessMap = await permissionService.resolveMultipleNodeAccess(actor, nodeIdsToVerify);

        const itemsWithAccess = items
            .map((item: StorageChildItem) => ({
                ...item,
                accessLevel: accessMap[item.id] ?? "NONE",
            }))
            .filter((item: StorageChildItem & { accessLevel: string }) => item.accessLevel !== "NONE");

        return {
            items: itemsWithAccess,
            total,
            page: query.page,
            limit: query.limit,
            totalPages: Math.ceil(total / query.limit) || 1,
        };
    }

    public async renameNode(actor: StorageActor, nodeId: string, payload: RenameNodeDto) {
        const node = await this.storageRepository.findNodeById(nodeId);

        if (!node || node.deletedAt) {
            throw new AppError("Node not found", 404, "NODE_NOT_FOUND");
        }

        if (node.trashedAt) {
            throw new AppError("This item is no longer available", 404, "NODE_UNAVAILABLE");
        }

        const accessLevel = await permissionService.resolveNodeAccess(actor, nodeId);

        if (!permissionService.canEdit(accessLevel)) {
            throw new AppError("You do not have permission to rename this node", 403, "FORBIDDEN");
        }

        if (node.name === payload.name) {
            return node;
        }

        const siblingNameTaken = await this.storageRepository.isSiblingNameTaken({
            parentId: node.parentId,
            name: payload.name,
            excludeNodeId: node.id,
        });

        if (siblingNameTaken) {
            throw new AppError(
                "A file or folder with the same name already exists in this location",
                409,
                "SIBLING_NAME_CONFLICT"
            );
        }

        return this.storageRepository.renameNode({
            nodeId: node.id,
            name: payload.name,
        });
    }

    public async deleteNode(actor: StorageActor, nodeId: string) {
        const node = await this.storageRepository.findNodeById(nodeId);

        if (!node || node.deletedAt) {
            throw new AppError("Node not found", 404, "NODE_NOT_FOUND");
        }

        if (node.trashedAt) {
            throw new AppError("This item is already in trash", 400, "NODE_ALREADY_TRASHED");
        }

        const accessLevel = await permissionService.resolveNodeAccess(actor, nodeId);

        if (!permissionService.canEdit(accessLevel)) {
            throw new AppError("You do not have permission to move this node to trash", 403, "FORBIDDEN");
        }

        const descendantNodeIds = await this.storageRepository.findDescendantNodeIds(node.id);
        const trashedAt = new Date();
        const purgeAt = new Date(trashedAt.getTime() + 30 * 24 * 60 * 60 * 1000);

        await this.storageRepository.preserveOriginalParentsForTrash(descendantNodeIds);

        await prisma.$transaction(async () => {
            await this.storageRepository.moveNodesToTrash({
                nodeIds: descendantNodeIds,
                trashedAt,
                trashedByUserId: actor.userId,
                purgeAt,
            });
        });

        return {
            success: true,
            nodeId: node.id,
            trashedAt,
            purgeAt,
        };
    }

    public async generateUploadSignature(
        actor: StorageActor,
        payload: GenerateUploadSignatureDto
    ): Promise<CloudinaryUploadSignatureResult> {
        await this.assertFolderExistsForWriteAccess(actor, payload.folderId);

        const timestamp = Math.floor(Date.now() / 1000);
        const folder = `${env.CLOUDINARY_UPLOAD_FOLDER}/${actor.userId}`;
        const uploadPreset = env.CLOUDINARY_UPLOAD_PRESET;

        const signature = cloudinaryV2.utils.api_sign_request(
            {
                timestamp,
                folder,
                upload_preset: uploadPreset,
            },
            env.CLOUDINARY_API_SECRET
        );

        return {
            timestamp,
            signature,
            apiKey: env.CLOUDINARY_API_KEY,
            cloudName: env.CLOUDINARY_CLOUD_NAME,
            folder,
            uploadPreset,
        };
    }

    public async createFileNode(actor: StorageActor, payload: CreateFileNodeDto) {
        await this.assertFolderExistsForWriteAccess(actor, payload.parentId);

        const existingSibling = await this.storageRepository.findActiveSiblingByName({
            parentId: payload.parentId,
            name: payload.name,
        });

        if (existingSibling) {
            if (existingSibling.type === "FOLDER") {
                // Folder name conflicts are still rejected
                throw new AppError(
                    "A folder with the same name already exists in this location",
                    409,
                    "SIBLING_NAME_CONFLICT"
                );
            }

            // Existing FILE with the same name → create a new version atomically
            const [updatedNode] = await Promise.all([
                fileVersionRepository.updateNodeLatestMetadata({
                    nodeId: existingSibling.id,
                    mimeType: payload.mimeType,
                    size: payload.size,
                    extension: payload.extension,
                    cloudinaryPublicId: payload.cloudinaryPublicId,
                    cloudinaryResourceType: payload.cloudinaryResourceType,
                }),
                fileVersionRepository.createVersionAutoIncrement({
                    nodeId: existingSibling.id,
                    uploadedByUserId: actor.userId,
                    cloudinaryPublicId: payload.cloudinaryPublicId,
                    cloudinaryResourceType: payload.cloudinaryResourceType,
                    mimeType: payload.mimeType,
                    size: payload.size,
                    extension: payload.extension,
                }),
            ]);

            return updatedNode;
        }

        // No name conflict — create a brand new file node
        const fileNode = await this.storageRepository.createFile({
            name: payload.name,
            parentId: payload.parentId,
            ownerId: actor.userId,
            mimeType: payload.mimeType,
            size: payload.size,
            extension: payload.extension,
            cloudinaryPublicId: payload.cloudinaryPublicId,
            cloudinaryResourceType: payload.cloudinaryResourceType,
        });

        await fileVersionRepository.createVersion({
            nodeId: fileNode.id,
            versionNumber: 1,
            uploadedByUserId: actor.userId,
            cloudinaryPublicId: payload.cloudinaryPublicId,
            cloudinaryResourceType: payload.cloudinaryResourceType,
            mimeType: payload.mimeType,
            size: payload.size,
            extension: payload.extension,
        });

        return fileNode;
    }

    public async getFileAccessUrl(actor: StorageActor, nodeId: string) {
        const node = await this.storageRepository.findNodeById(nodeId);

        if (!node || node.deletedAt) {
            throw new AppError("File not found", 404, "FILE_NOT_FOUND");
        }

        if (node.trashedAt) {
            throw new AppError("This file is no longer available", 404, "FILE_UNAVAILABLE");
        }

        if (node.type !== "FILE") {
            throw new AppError("Access URL can only be generated for files", 400, "INVALID_FILE_NODE");
        }

        const accessLevel = await permissionService.resolveNodeAccess(actor, nodeId);

        if (!permissionService.canRead(accessLevel)) {
            throw new AppError("You do not have permission to access this file", 403, "FORBIDDEN");
        }

        if (!node.cloudinaryPublicId || !node.cloudinaryResourceType) {
            throw new AppError("File storage metadata is missing", 500, "FILE_STORAGE_METADATA_MISSING");
        }

        return {
            url: this.buildSignedFileAccessUrl(node.cloudinaryPublicId, node.cloudinaryResourceType),
        };
    }
}

export const storageService = new StorageService();