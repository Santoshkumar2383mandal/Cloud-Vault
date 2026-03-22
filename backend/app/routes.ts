import authRoutes from "@/auth/auth.routes";
import { storageRouter } from "@/storage/storage.routes";
import { Router } from "express";
import { sharingRouter } from "./sharing/sharing.routes";
import { publicLinksRoutes } from "./public-links/public-links.routes";
import { adminRouter } from "./admin/admin.routes";
import { searchRouter } from "./search/search.routes";
import trashRouter from "./trash/trash.routes";
import { dashboardRouter } from "./dashboard/dashboard.routes";
import { starredRouter } from "./starred/starred.routes";
import { recentRouter } from "./recent/recent.routes";
import { fileVersionRouter } from "./file-versions/file-versions.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/storage", storageRouter);
router.use("/shares", sharingRouter);
router.use("/admin", adminRouter);
router.use("/search", searchRouter);
router.use("/", publicLinksRoutes);
router.use("/trash", trashRouter);
// Feature routes
router.use("/dashboard", dashboardRouter);
router.use("/starred", starredRouter);
router.use("/recent", recentRouter);
router.use("/files", fileVersionRouter);

export default router;