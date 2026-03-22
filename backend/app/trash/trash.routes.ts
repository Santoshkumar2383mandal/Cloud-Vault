import { Router } from "express";
import { authenticate } from "@/common";
import { trashController } from "./trash.controller";
import { validateRequest } from "@/common/middleware/zod-validation";
import { listTrashQuerySchema } from "./trash.schemas";
import { trashActionLimiter } from "@/common/middleware/rateLimiter";

const trashRouter = Router();

// All trash endpoints require authentication
trashRouter.get(
    "/",
    validateRequest(listTrashQuerySchema, "query"),
    authenticate,
    trashController.listTrash.bind(trashController)
);
trashRouter.post("/restore-all", authenticate, trashActionLimiter, trashController.restoreAll.bind(trashController));
trashRouter.delete("/empty", authenticate, trashActionLimiter, trashController.emptyTrash.bind(trashController));
trashRouter.post("/:id/restore", authenticate, trashActionLimiter, trashController.restoreNode.bind(trashController));

export default trashRouter;