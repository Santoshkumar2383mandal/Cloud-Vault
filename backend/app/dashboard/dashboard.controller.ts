import type { Request, Response } from "express";
import { catchAsync } from "../common/helpers/validators";
import { dashboardService } from "./dashboard.service";

type AuthenticatedRequestUser = {
    userId: string;
    role: "ADMIN" | "USER";
};

type AuthenticatedRequest = Request & {
    user: AuthenticatedRequestUser;
};

class DashboardController {
    public getDashboard = catchAsync(async (req: Request, res: Response) => {
        const authenticatedReq = req as AuthenticatedRequest;

        const data = await dashboardService.getDashboard({
            userId: authenticatedReq.user.userId,
            role: authenticatedReq.user.role,
        });

        res.status(200).json({
            success: true,
            message: "Dashboard data fetched successfully",
            data,
        });
    });
}

export const dashboardController = new DashboardController();
