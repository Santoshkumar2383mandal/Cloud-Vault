import { Router } from "express";
import { adminController } from "./admin.controller";
import { authenticate } from "../common/middleware/auth";
import { adminLimiter } from "../common/middleware/rateLimiter";

const adminRouter = Router();

adminRouter.get("/shares/recent", authenticate, adminLimiter, adminController.getRecentShares.bind(adminController));
adminRouter.get("/activity", authenticate, adminLimiter, adminController.getActivityFeed.bind(adminController));

export { adminRouter };
