import { Router } from "express";
import { authenticate } from "@/common/middleware/auth";
import { dashboardController } from "./dashboard.controller";
import { feedLimiter } from "@/common/middleware/rateLimiter";

const dashboardRouter = Router();

dashboardRouter.get("/", authenticate, feedLimiter, dashboardController.getDashboard);

export { dashboardRouter };
