import { Router } from "express";
import { fileVersionController } from "./file-versions.controller";
import { authenticate } from "@/common";
import { validateRequest } from "@/common/middleware/zod-validation";
import {
    fileIdParamSchema,
    versionIdParamSchema,
    diffQuerySchema,
} from "./file-versions.schemas";
import { fileVersionLimiter } from "@/common/middleware/rateLimiter";

const fileVersionRouter = Router();

// GET /api/files/:id/versions/diff  — must be registered BEFORE the /:versionId routes
// to prevent Express from treating "diff" as a versionId param.
fileVersionRouter.get(
    "/:id/versions/diff",
    validateRequest(fileIdParamSchema, "params"),
    validateRequest(diffQuerySchema, "query"),
    authenticate,
    fileVersionLimiter,
    fileVersionController.diffVersions.bind(fileVersionController)
);

// GET /api/files/:id/versions
fileVersionRouter.get(
    "/:id/versions",
    validateRequest(fileIdParamSchema, "params"),
    authenticate,
    fileVersionController.listVersions.bind(fileVersionController)
);

// GET /api/files/:id/versions/:versionId/access-url
fileVersionRouter.get(
    "/:id/versions/:versionId/access-url",
    validateRequest(versionIdParamSchema, "params"),
    authenticate,
    fileVersionController.getVersionAccessUrl.bind(fileVersionController)
);

// POST /api/files/:id/versions/:versionId/restore
fileVersionRouter.post(
    "/:id/versions/:versionId/restore",
    validateRequest(versionIdParamSchema, "params"),
    authenticate,
    fileVersionLimiter,
    fileVersionController.restoreVersion.bind(fileVersionController)
);

export { fileVersionRouter };
