import { Router } from "express";
import { authenticate } from "@/common/middleware/auth";
import { starredController } from "./starred.controller";
import { validateRequest } from "@/common/middleware/zod-validation";
import { listStarredQuerySchema } from "./starred.schemas";
import { starActionLimiter, feedLimiter } from "@/common/middleware/rateLimiter";

const starredRouter = Router();

// All starred endpoints require authentication
starredRouter.get(
    "/",
    validateRequest(listStarredQuerySchema, "query"),
    authenticate,
    feedLimiter,
    starredController.listStarred
);
starredRouter.get("/:nodeId/status", authenticate, starredController.getStarStatus);
starredRouter.post("/:nodeId", authenticate, starActionLimiter, starredController.starNode);
starredRouter.delete("/:nodeId", authenticate, starActionLimiter, starredController.unstarNode);

export { starredRouter };
