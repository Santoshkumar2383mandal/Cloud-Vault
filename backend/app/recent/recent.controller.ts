import type { Request, Response } from "express";
import { catchAsync } from "../common/helpers/validators";
import { recentService } from "./recent.service";
import { z } from "zod";

const listRecentQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(20).default(20),
});

type AuthenticatedRequestUser = {
    userId: string;
    role: "ADMIN" | "USER";
};

type AuthenticatedRequest = Request & {
    user: AuthenticatedRequestUser;
};

class RecentController {
    public listRecent = catchAsync(async (req: Request, res: Response) => {
        const authenticatedReq = req as AuthenticatedRequest;
        const { page, limit } = listRecentQuerySchema.parse(req.query);

        const result = await recentService.listRecent(
            { userId: authenticatedReq.user.userId, role: authenticatedReq.user.role },
            page,
            limit
        );

        res.status(200).json({ success: true, message: "Recent files fetched", data: result });
    });
}

export const recentController = new RecentController();
