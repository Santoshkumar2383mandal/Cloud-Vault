import type { Request, Response } from "express";
import { catchAsync } from "../common/helpers/validators";
import {
    fileIdParamSchema,
    versionIdParamSchema,
    diffQuerySchema,
} from "./file-versions.schemas";
import { fileVersionService } from "./file-versions.service";
import { recentService } from "../recent/recent.service";

type AuthenticatedRequestUser = {
    userId: string;
    role: "ADMIN" | "USER";
};

type AuthenticatedRequest = Request & {
    user: AuthenticatedRequestUser;
};

class FileVersionController {
    /** GET /api/files/:id/versions */
    public listVersions = catchAsync(async (req: Request, res: Response) => {
        const authenticatedReq = req as AuthenticatedRequest;
        const { id } = fileIdParamSchema.parse(req.params);

        const result = await fileVersionService.listVersions(
            {
                userId: authenticatedReq.user.userId,
                role: authenticatedReq.user.role,
            },
            id
        );

        res.status(200).json({
            success: true,
            message: "Version history fetched successfully",
            data: result,
        });
    });

    /** GET /api/files/:id/versions/:versionId/access-url */
    public getVersionAccessUrl = catchAsync(async (req: Request, res: Response) => {
        const authenticatedReq = req as AuthenticatedRequest;
        const { id, versionId } = versionIdParamSchema.parse(req.params);

        const result = await fileVersionService.getVersionAccessUrl(
            {
                userId: authenticatedReq.user.userId,
                role: authenticatedReq.user.role,
            },
            id,
            versionId
        );

        res.status(200).json({
            success: true,
            message: "Version access URL generated successfully",
            data: result,
        });
    });

    /** POST /api/files/:id/versions/:versionId/restore */
    public restoreVersion = catchAsync(async (req: Request, res: Response) => {
        const authenticatedReq = req as AuthenticatedRequest;
        const { id, versionId } = versionIdParamSchema.parse(req.params);

        const result = await fileVersionService.restoreVersion(
            {
                userId: authenticatedReq.user.userId,
                role: authenticatedReq.user.role,
            },
            id,
            versionId
        );

        // Record a MODIFIED activity when a version is restored.
        // Best-effort: tracking failures are logged but never propagated.
        recentService.recordActivity(authenticatedReq.user.userId, id, "MODIFIED").catch((err: unknown) => {
            console.error("[recent] Failed to record MODIFIED activity for version restore on node", id, err);
        });

        res.status(200).json({
            success: true,
            message: "Version restored successfully",
            data: result,
        });
    });

    /** GET /api/files/:id/versions/diff?from=...&to=... */
    public diffVersions = catchAsync(async (req: Request, res: Response) => {
        const authenticatedReq = req as AuthenticatedRequest;
        const { id } = fileIdParamSchema.parse(req.params);
        const { from, to } = diffQuerySchema.parse(req.query);

        const result = await fileVersionService.diffVersions(
            {
                userId: authenticatedReq.user.userId,
                role: authenticatedReq.user.role,
            },
            id,
            from,
            to
        );

        res.status(200).json({
            success: true,
            message: "Diff generated successfully",
            data: result,
        });
    });
}

export const fileVersionController = new FileVersionController();
