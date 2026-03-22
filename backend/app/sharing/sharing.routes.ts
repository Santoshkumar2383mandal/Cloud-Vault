import { Router } from "express";
import { sharingController } from "./sharing.controller";
import { authenticate } from "../common/middleware/auth";
import { validateRequest } from "@/common/middleware/zod-validation";
import { createShareSchema, updateShareSchema, listSharingQuerySchema } from "./sharing.schemas";
import { createShareLimiter } from "@/common/middleware/rateLimiter";

const sharingRouter = Router();

sharingRouter.post(
  "/",
  validateRequest(createShareSchema),
  authenticate,
  createShareLimiter,
  sharingController.createShare.bind(sharingController)
);

sharingRouter.get(
  "/shared-with-me",
  validateRequest(listSharingQuerySchema, "query"),
  authenticate,
  sharingController.getSharedWithMe.bind(sharingController)
);

sharingRouter.get(
  "/node/:nodeId",
  validateRequest(listSharingQuerySchema, "query"),
  authenticate,
  sharingController.listSharesForNode.bind(sharingController)
);

sharingRouter.patch(
  "/:id",
  validateRequest(updateShareSchema),
  authenticate,
  sharingController.updateShare.bind(sharingController)
);

sharingRouter.delete(
  "/:id",
  authenticate,
  sharingController.deleteShare.bind(sharingController)
);

export { sharingRouter };