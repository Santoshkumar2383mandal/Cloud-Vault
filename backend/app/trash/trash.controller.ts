import type { Request, Response } from "express";
import { catchAsync } from "../common/helpers/validators";
import { listTrashQuerySchema } from "./trash.schemas";
import { trashService } from "./trash.service";

type AuthenticatedRequestUser = {
    userId: string;
    role: "ADMIN" | "USER";
};

type AuthenticatedRequest = Request & {
    user: AuthenticatedRequestUser;
};

class TrashController {
    public listTrash = catchAsync(async (req: Request, res: Response) => {
        const authenticatedReq = req as AuthenticatedRequest;
        const parsedQuery = listTrashQuerySchema.parse(req.query);

        const result = await trashService.listTrash(
            {
                userId: authenticatedReq.user.userId,
                role: authenticatedReq.user.role,
            },
            {
                page: parsedQuery.page,
                limit: parsedQuery.limit,
                q: parsedQuery.q,
                sortBy: parsedQuery.sortBy,
                sortOrder: parsedQuery.sortOrder,
                type: parsedQuery.type,
            }
        );

        res.status(200).json({
            success: true,
            message: "Trash items fetched successfully",
            data: result,
        });
    });

    public restoreNode = catchAsync(async (req: Request, res: Response) => {
        const authenticatedReq = req as AuthenticatedRequest;
        const nodeId = req.params.id;

        const result = await trashService.restoreNode(
            {
                userId: authenticatedReq.user.userId,
                role: authenticatedReq.user.role,
            },
            nodeId
        );

        res.status(200).json({
            success: true,
            message: "Trash item restored successfully",
            data: result,
        });
    });

    public restoreAll = catchAsync(async (req: Request, res: Response) => {
        const authenticatedReq = req as AuthenticatedRequest;

        const result = await trashService.restoreAll({
            userId: authenticatedReq.user.userId,
            role: authenticatedReq.user.role,
        });

        res.status(200).json({
            success: true,
            message: "All trash items restored successfully",
            data: result,
        });
    });

    public emptyTrash = catchAsync(async (req: Request, res: Response) => {
        const authenticatedReq = req as AuthenticatedRequest;

        const result = await trashService.emptyTrash({
            userId: authenticatedReq.user.userId,
            role: authenticatedReq.user.role,
        });

        res.status(200).json({
            success: true,
            message: "Trash emptied successfully",
            data: result,
        });
    });
}

export const trashController = new TrashController();