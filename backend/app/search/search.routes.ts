import { Router } from "express";
import { searchController } from "./search.controller";
import { authenticate } from "@/common";
import { validateRequest } from "@/common/middleware/zod-validation";
import { searchQuerySchema } from "./search.schemas";
import { searchLimiter } from "@/common/middleware/rateLimiter";

const searchRouter = Router();

searchRouter.get(
    "/",
    validateRequest(searchQuerySchema, "query"),
    authenticate,
    searchLimiter,
    searchController.search.bind(searchController)
);

export { searchRouter };
