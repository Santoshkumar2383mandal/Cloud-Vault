import type { Request, Response } from "express";
import { catchAsync } from "../common/helpers/validators";
import { listStarredQuerySchema } from "./starred.schemas";
import { starredService } from "./starred.service";

type AuthenticatedRequestUser = {
    userId: string;
    role: "ADMIN" | "USER";
};

type AuthenticatedRequest = Request & {
    user: AuthenticatedRequestUser;
};

class StarredController {
    public listStarred = catchAsync(async (req: Request, res: Response) => {
        const authenticatedReq = req as AuthenticatedRequest;
        const { page, limit } = listStarredQuerySchema.parse(req.query);

        const result = await starredService.listStarred(
            { userId: authenticatedReq.user.userId, role: authenticatedReq.user.role },
            page,
            limit
        );

        res.status(200).json({ success: true, message: "Starred items fetched", data: result });
    });

    public starNode = catchAsync(async (req: Request, res: Response) => {
        const authenticatedReq = req as AuthenticatedRequest;
        const nodeId = req.params.nodeId;

        const result = await starredService.starNode(
            { userId: authenticatedReq.user.userId, role: authenticatedReq.user.role },
            nodeId
        );

        res.status(200).json({ success: true, message: "Item starred successfully", data: result });
    });

    public unstarNode = catchAsync(async (req: Request, res: Response) => {
        const authenticatedReq = req as AuthenticatedRequest;
        const nodeId = req.params.nodeId;

        const result = await starredService.unstarNode(
            { userId: authenticatedReq.user.userId, role: authenticatedReq.user.role },
            nodeId
        );

        res.status(200).json({ success: true, message: "Item unstarred successfully", data: result });
    });

    public getStarStatus = catchAsync(async (req: Request, res: Response) => {
        const authenticatedReq = req as AuthenticatedRequest;
        const nodeId = req.params.nodeId;

        const result = await starredService.getStarStatus(
            { userId: authenticatedReq.user.userId, role: authenticatedReq.user.role },
            nodeId
        );

        res.status(200).json({ success: true, message: "Star status fetched", data: result });
    });
}

export const starredController = new StarredController();
