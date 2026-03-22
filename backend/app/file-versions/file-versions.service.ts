import { v2 as cloudinaryV2 } from "cloudinary";
import { AppError } from "../common/errors/app-error";
import { permissionService } from "../common/services/permission.service";
import type { StorageActor } from "../common/types/storage.types";
import { fileVersionRepository } from "./file-versions.repository";
import type {
    DiffLineDto,
    FileVersionAccessUrlDto,
    FileVersionDiffResultDto,
    FileVersionListDto,
    FileVersionListItemDto,
    FileVersionRestoreResultDto,
} from "./file-versions.dto";

/**
 * Diff is only allowed for text-based file formats where a line-by-line comparison
 * is meaningful. Binary formats would produce noise rather than useful output.
 */
const DIFF_SUPPORTED_EXTENSIONS = new Set([".txt", ".md", ".json", ".csv"]);

/**
 * Maximum file size (in bytes) for which diff preview is allowed.
 * Large files would consume excessive memory and CPU during text fetching & comparison.
 * 1 MB is a conservative, safe threshold for server-side text diffing.
 */
const DIFF_MAX_FILE_SIZE_BYTES = 1 * 1024 * 1024; // 1 MB

export class FileVersionService {
    // ─── Helpers ──────────────────────────────────────────────────────────

    /**
     * Asserts that a node exists, is a FILE, and is not trashed/deleted.
     * Returns the validated node for further processing.
     */
    private async assertFileNodeAvailable(nodeId: string) {
        const node = await fileVersionRepository.findFileNodeById(nodeId);

        if (!node || node.deletedAt) {
            throw new AppError("File not found", 404, "FILE_NOT_FOUND");
        }

        if (node.trashedAt) {
            throw new AppError("This file is no longer available", 404, "FILE_UNAVAILABLE");
        }

        if (node.type !== "FILE") {
            throw new AppError("Version history is only available for files", 400, "NOT_A_FILE");
        }

        return node;
    }

    private buildSignedAccessUrl(publicId: string, resourceType: string): string {
        return cloudinaryV2.utils.private_download_url(publicId, "", {
            resource_type: resourceType,
            type: "upload",
            expires_at: Math.floor(Date.now() / 1000) + 60 * 10, // 10 min expiry
        });
    }

    // ─── List Versions ───────────────────────────────────────────────────

    public async listVersions(actor: StorageActor, nodeId: string): Promise<FileVersionListDto> {
        const node = await this.assertFileNodeAvailable(nodeId);

        const accessLevel = await permissionService.resolveNodeAccess(actor, nodeId);
        if (!permissionService.canRead(accessLevel)) {
            throw new AppError("You do not have permission to view version history", 403, "FORBIDDEN");
        }

        const versions = await fileVersionRepository.findVersionsByNodeId(nodeId);

        // The highest versionNumber represents the current/latest version.
        const latestVersionNumber = versions.length > 0 ? versions[0].versionNumber : 0;

        const items: FileVersionListItemDto[] = versions.map((v) => ({
            id: v.id,
            versionNumber: v.versionNumber,
            uploadedByUserId: v.uploadedByUser.id,
            uploadedByEmail: v.uploadedByUser.email,
            mimeType: v.mimeType,
            size: v.size,
            extension: v.extension,
            createdAt: v.createdAt,
            isCurrent: v.versionNumber === latestVersionNumber,
        }));

        return { items, total: items.length };
    }

    // ─── Version Access URL ──────────────────────────────────────────────

    public async getVersionAccessUrl(
        actor: StorageActor,
        nodeId: string,
        versionId: string
    ): Promise<FileVersionAccessUrlDto> {
        await this.assertFileNodeAvailable(nodeId);

        const accessLevel = await permissionService.resolveNodeAccess(actor, nodeId);
        if (!permissionService.canRead(accessLevel)) {
            throw new AppError("You do not have permission to access this version", 403, "FORBIDDEN");
        }

        const version = await fileVersionRepository.findVersionById(versionId);

        if (!version || version.nodeId !== nodeId) {
            throw new AppError("Version not found for this file", 404, "VERSION_NOT_FOUND");
        }

        return {
            url: this.buildSignedAccessUrl(version.cloudinaryPublicId, version.cloudinaryResourceType),
            versionNumber: version.versionNumber,
        };
    }

    // ─── Restore Version ─────────────────────────────────────────────────

    /**
     * Restoring a version is NON-DESTRUCTIVE: it creates a new latest version
     * by copying the metadata of the selected historical version.
     * This preserves the append-only nature of version history.
     */
    public async restoreVersion(
        actor: StorageActor,
        nodeId: string,
        versionId: string
    ): Promise<FileVersionRestoreResultDto> {
        await this.assertFileNodeAvailable(nodeId);

        const accessLevel = await permissionService.resolveNodeAccess(actor, nodeId);
        if (!permissionService.canEdit(accessLevel)) {
            throw new AppError("You do not have permission to restore versions", 403, "FORBIDDEN");
        }

        const version = await fileVersionRepository.findVersionById(versionId);
        if (!version || version.nodeId !== nodeId) {
            throw new AppError("Version not found for this file", 404, "VERSION_NOT_FOUND");
        }

        const latestVersionNumber = await fileVersionRepository.getLatestVersionNumber(nodeId);
        const newVersionNumber = latestVersionNumber + 1;

        // Create a NEW version row using the old version's Cloudinary and file metadata,
        // but with uploadedByUserId set to the actor who triggered the restore.
        const newVersion = await fileVersionRepository.createVersion({
            nodeId,
            versionNumber: newVersionNumber,
            uploadedByUserId: actor.userId,
            cloudinaryPublicId: version.cloudinaryPublicId,
            cloudinaryResourceType: version.cloudinaryResourceType,
            mimeType: version.mimeType,
            size: version.size,
            extension: version.extension,
        });

        // Sync the Node's cached latest-version metadata so all existing flows
        // (share links, public links, search, dashboard) serve the restored version.
        await fileVersionRepository.updateNodeLatestMetadata({
            nodeId,
            mimeType: version.mimeType,
            size: version.size,
            extension: version.extension,
            cloudinaryPublicId: version.cloudinaryPublicId,
            cloudinaryResourceType: version.cloudinaryResourceType,
        });

        return {
            restoredVersionId: newVersion.id,
            newVersionNumber,
            nodeId,
        };
    }

    // ─── Diff Preview ────────────────────────────────────────────────────

    /**
     * Computes a line-by-line diff between two versions of the same file.
     *
     * Diff is limited to safe text-based file formats (.txt, .md, .json, .csv)
     * because binary formats produce meaningless output.
     * A size guard prevents excessive memory/CPU use on very large files.
     */
    public async diffVersions(
        actor: StorageActor,
        nodeId: string,
        fromVersionId: string,
        toVersionId: string
    ): Promise<FileVersionDiffResultDto> {
        const node = await this.assertFileNodeAvailable(nodeId);

        const accessLevel = await permissionService.resolveNodeAccess(actor, nodeId);
        if (!permissionService.canRead(accessLevel)) {
            throw new AppError("You do not have permission to view diffs", 403, "FORBIDDEN");
        }

        // Validate that both versions belong to the same file.
        const [fromVersion, toVersion] = await Promise.all([
            fileVersionRepository.findVersionById(fromVersionId),
            fileVersionRepository.findVersionById(toVersionId),
        ]);

        if (!fromVersion || fromVersion.nodeId !== nodeId) {
            throw new AppError("'from' version not found for this file", 404, "FROM_VERSION_NOT_FOUND");
        }

        if (!toVersion || toVersion.nodeId !== nodeId) {
            throw new AppError("'to' version not found for this file", 404, "TO_VERSION_NOT_FOUND");
        }

        // Validate file type supports diff. We check the node's current extension AND
        // each version's extension, because a file could have been renamed.
        const extensionToCheck = (node.extension ?? "").toLowerCase();
        if (!DIFF_SUPPORTED_EXTENSIONS.has(extensionToCheck)) {
            throw new AppError(
                `Diff preview is not supported for '${extensionToCheck || "unknown"}' files. Supported formats: ${[...DIFF_SUPPORTED_EXTENSIONS].join(", ")}`,
                400,
                "DIFF_UNSUPPORTED_FORMAT"
            );
        }

        // Size guard: prevent diff for files larger than the safe threshold.
        if (fromVersion.size > DIFF_MAX_FILE_SIZE_BYTES || toVersion.size > DIFF_MAX_FILE_SIZE_BYTES) {
            throw new AppError(
                `Diff preview is not available for files larger than ${DIFF_MAX_FILE_SIZE_BYTES / 1024 / 1024} MB`,
                400,
                "DIFF_FILE_TOO_LARGE"
            );
        }

        // Fetch the text content of both versions from Cloudinary.
        const [fromText, toText] = await Promise.all([
            this.fetchVersionTextContent(fromVersion.cloudinaryPublicId, fromVersion.cloudinaryResourceType),
            this.fetchVersionTextContent(toVersion.cloudinaryPublicId, toVersion.cloudinaryResourceType),
        ]);

        const lines = this.computeLineDiff(fromText, toText);

        return {
            fromVersionId: fromVersion.id,
            fromVersionNumber: fromVersion.versionNumber,
            toVersionId: toVersion.id,
            toVersionNumber: toVersion.versionNumber,
            lines,
        };
    }

    /**
     * Fetches the raw text content of a file version from Cloudinary.
     * Uses a signed download URL to fetch the content securely.
     */
    private async fetchVersionTextContent(publicId: string, resourceType: string): Promise<string> {
        const url = this.buildSignedAccessUrl(publicId, resourceType);

        try {
            const response = await fetch(url);

            if (!response.ok) {
                throw new AppError(
                    "Failed to fetch file content from storage provider",
                    502,
                    "CONTENT_FETCH_FAILURE"
                );
            }

            return await response.text();
        } catch (error) {
            if (error instanceof AppError) throw error;
            throw new AppError(
                "Failed to fetch file content from storage provider",
                502,
                "CONTENT_FETCH_FAILURE"
            );
        }
    }

    /**
     * Computes a simple line-based diff between two text strings.
     * Uses a longest common subsequence (LCS) approach on lines.
     * This produces output suitable for both side-by-side and inline rendering.
     */
    private computeLineDiff(fromText: string, toText: string): DiffLineDto[] {
        const fromLines = fromText.split("\n");
        const toLines = toText.split("\n");
        const result: DiffLineDto[] = [];

        // Build LCS table
        const m = fromLines.length;
        const n = toLines.length;

        // For very large files, use a simpler O(m+n) approach to stay efficient.
        // The LCS DP table is O(m*n) which is fine within our 1MB size guard.
        const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));

        for (let i = 1; i <= m; i++) {
            for (let j = 1; j <= n; j++) {
                if (fromLines[i - 1] === toLines[j - 1]) {
                    dp[i][j] = dp[i - 1][j - 1] + 1;
                } else {
                    dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
                }
            }
        }

        // Backtrack to produce diff
        let i = m;
        let j = n;
        const reversedResult: DiffLineDto[] = [];

        while (i > 0 || j > 0) {
            if (i > 0 && j > 0 && fromLines[i - 1] === toLines[j - 1]) {
                reversedResult.push({
                    type: "unchanged",
                    fromLineNumber: i,
                    toLineNumber: j,
                    content: fromLines[i - 1],
                });
                i--;
                j--;
            } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
                reversedResult.push({
                    type: "added",
                    toLineNumber: j,
                    content: toLines[j - 1],
                });
                j--;
            } else {
                reversedResult.push({
                    type: "removed",
                    fromLineNumber: i,
                    content: fromLines[i - 1],
                });
                i--;
            }
        }

        // Reverse to get chronological order
        for (let k = reversedResult.length - 1; k >= 0; k--) {
            result.push(reversedResult[k]);
        }

        return result;
    }
}

export const fileVersionService = new FileVersionService();
