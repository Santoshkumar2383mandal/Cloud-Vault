import { Router } from "express";
import { authenticate } from "@/common/middleware/auth";
import { recentController } from "./recent.controller";
import { feedLimiter } from "@/common/middleware/rateLimiter";

const recentRouter = Router();

// All recent endpoints require authentication
recentRouter.get("/", authenticate, feedLimiter, recentController.listRecent);

export { recentRouter };
