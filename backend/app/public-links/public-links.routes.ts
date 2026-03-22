import { Router } from "express";
import { publicLinksController } from "./public-links.controller";
import { authenticate } from "../common/middleware/auth";
import { validateRequest } from "@/common/middleware/zod-validation";
import { createPublicLinkSchema } from "./public-links.schemas";
import {
  createPublicLinkLimiter,
  publicTokenLimiter,
  publicFileAccessLimiter,
} from "../common/middleware/rateLimiter";

const router = Router();

// --- Authenticated Endpoints ---
router.post(
    "/public-links",
    validateRequest(createPublicLinkSchema),
    authenticate,
    createPublicLinkLimiter,
    publicLinksController.createPublicLink.bind(publicLinksController)
);
router.get("/public-links/node/:nodeId", authenticate, publicLinksController.listPublicLinksForNode.bind(publicLinksController));
router.patch("/public-links/:id/revoke", authenticate, publicLinksController.revokePublicLink.bind(publicLinksController));
router.delete("/public-links/:id", authenticate, publicLinksController.deletePublicLink.bind(publicLinksController));

// --- Anonymous Public Endpoints (No Auth Required) ---
router.get("/public/:token", publicTokenLimiter, publicLinksController.publicGetNode.bind(publicLinksController));
router.get("/public/:token/children", publicTokenLimiter, publicLinksController.publicListChildren.bind(publicLinksController));
router.get("/public/:token/breadcrumbs", publicTokenLimiter, publicLinksController.publicGetBreadcrumbs.bind(publicLinksController));
router.get("/public/:token/file-access-url", publicFileAccessLimiter, publicLinksController.publicGetFileAccessUrl.bind(publicLinksController));
router.get("/public/:token/files/:nodeId/access-url", publicFileAccessLimiter, publicLinksController.publicGetChildFileAccessUrl.bind(publicLinksController));

export { router as publicLinksRoutes };
