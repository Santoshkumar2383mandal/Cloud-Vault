import type { PrismaClient } from "@prisma/client";
import prisma from "../common/lib/prisma";

type CreateFileVersionInput = {
    nodeId: string;
    versionNumber: number;
    uploadedByUserId: string;
    cloudinaryPublicId: string;
    cloudinaryResourceType: string;
    mimeType: string;
    size: number;
    extension: string | null;
};

type UpdateNodeLatestMetadataInput = {
    nodeId: string;
    mimeType: string;
    size: number;
    extension: string | null;
    cloudinaryPublicId: string;
    cloudinaryResourceType: string;
};

export class FileVersionRepository {
    constructor(private readonly prismaClient: PrismaClient) { }

    /**
     * Returns the file node with just enough fields to verify identity, type, and access.
     * Trashed/deleted status is included so the caller can enforce availability rules.
     */
    public async findFileNodeById(nodeId: string) {
        return this.prismaClient.node.findUnique({
            where: { id: nodeId },
            select: {
                id: true,
                type: true,
                name: true,
                ownerId: true,
                mimeType: true,
                extension: true,
                size: true,
                cloudinaryPublicId: true,
                cloudinaryResourceType: true,
                deletedAt: true,
                trashedAt: true,
            },
        });
    }

    /** Returns all versions for a node, ordered newest-first. */
    public async findVersionsByNodeId(nodeId: string) {
        return this.prismaClient.fileVersion.findMany({
            where: { nodeId },
            orderBy: { versionNumber: "desc" },
            include: {
                uploadedByUser: {
                    select: {
                        id: true,
                        email: true,
                    },
                },
            },
        });
    }

    /** Returns a single version by its id. */
    public async findVersionById(versionId: string) {
        return this.prismaClient.fileVersion.findUnique({
            where: { id: versionId },
        });
    }

    /** Returns the highest versionNumber for a given node, or 0 if none exist. */
    public async getLatestVersionNumber(nodeId: string): Promise<number> {
        const result = await this.prismaClient.fileVersion.findFirst({
            where: { nodeId },
            orderBy: { versionNumber: "desc" },
            select: { versionNumber: true },
        });
        return result?.versionNumber ?? 0;
    }

    /** Inserts a new FileVersion row. */
    public async createVersion(data: CreateFileVersionInput) {
        return this.prismaClient.fileVersion.create({
            data: {
                nodeId: data.nodeId,
                versionNumber: data.versionNumber,
                uploadedByUserId: data.uploadedByUserId,
                cloudinaryPublicId: data.cloudinaryPublicId,
                cloudinaryResourceType: data.cloudinaryResourceType,
                mimeType: data.mimeType,
                size: data.size,
                extension: data.extension,
            },
        });
    }

    /**
     * Atomically creates a new version by computing MAX(versionNumber) + 1
     * inside a serializable transaction to eliminate race conditions when multiple
     * uploads happen concurrently for the same file.
     */
    public async createVersionAutoIncrement(data: Omit<CreateFileVersionInput, "versionNumber">) {
        return this.prismaClient.$transaction(async (tx) => {
            const latest = await tx.fileVersion.findFirst({
                where: { nodeId: data.nodeId },
                orderBy: { versionNumber: "desc" },
                select: { versionNumber: true },
            });
            const nextVersionNumber = (latest?.versionNumber ?? 0) + 1;

            return tx.fileVersion.create({
                data: {
                    nodeId: data.nodeId,
                    versionNumber: nextVersionNumber,
                    uploadedByUserId: data.uploadedByUserId,
                    cloudinaryPublicId: data.cloudinaryPublicId,
                    cloudinaryResourceType: data.cloudinaryResourceType,
                    mimeType: data.mimeType,
                    size: data.size,
                    extension: data.extension,
                },
            });
        }, { isolationLevel: "Serializable" });
    }

    /**
     * Updates the Node row's cached latest-version metadata fields.
     * This keeps all existing flows (shares, public links, search, dashboard) working
     * because they read directly from the Node row.
     */
    public async updateNodeLatestMetadata(data: UpdateNodeLatestMetadataInput) {
        return this.prismaClient.node.update({
            where: { id: data.nodeId },
            data: {
                mimeType: data.mimeType,
                size: data.size,
                extension: data.extension,
                cloudinaryPublicId: data.cloudinaryPublicId,
                cloudinaryResourceType: data.cloudinaryResourceType,
            },
        });
    }

    /**
     * Returns all FileVersion rows for a set of node IDs.
     * Used during trash purge to collect all Cloudinary assets that need cleanup.
     */
    public async findVersionsByNodeIds(nodeIds: string[]) {
        if (nodeIds.length === 0) return [];

        return this.prismaClient.fileVersion.findMany({
            where: {
                nodeId: { in: nodeIds },
            },
            select: {
                id: true,
                nodeId: true,
                cloudinaryPublicId: true,
                cloudinaryResourceType: true,
            },
        });
    }

    /** Deletes all FileVersion rows for a set of node IDs. */
    public async deleteVersionsByNodeIds(nodeIds: string[]) {
        if (nodeIds.length === 0) return { count: 0 };

        return this.prismaClient.fileVersion.deleteMany({
            where: {
                nodeId: { in: nodeIds },
            },
        });
    }
}

export const fileVersionRepository = new FileVersionRepository(prisma);
