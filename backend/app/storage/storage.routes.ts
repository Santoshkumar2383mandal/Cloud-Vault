import { Router } from "express";
import { storageController } from "./storage.controller";
import { authenticate, authorize } from "@/common";
import { validateRequest } from "@/common/middleware/zod-validation";
import {
    createFolderSchema,
    createFileNodeSchema,
    generateUploadSignatureSchema,
    listChildrenQuerySchema,
    renameNodeSchema,
} from "./storage.schemas";
import {
    uploadSignatureLimiter,
    createFolderLimiter,
    createFileNodeLimiter,
    fileAccessUrlLimiter,
    deleteLimiter,
} from "@/common/middleware/rateLimiter";

const storageRouter = Router();

storageRouter.post(
    "/folders",
    validateRequest(createFolderSchema),
    authenticate,
    createFolderLimiter,
    storageController.createFolder.bind(storageController)
);

storageRouter.post(
    "/uploads/sign",
    validateRequest(generateUploadSignatureSchema),
    authenticate,
    uploadSignatureLimiter,
    storageController.generateUploadSignature.bind(storageController)
);

storageRouter.post(
    "/files",
    validateRequest(createFileNodeSchema),
    authenticate,
    createFileNodeLimiter,
    storageController.createFileNode.bind(storageController)
);

storageRouter.get(
    "/root/children",
    validateRequest(listChildrenQuerySchema, "query"),
    authenticate,
    storageController.listRootChildren.bind(storageController)
);

storageRouter.get(
    "/:id/children",
    validateRequest(listChildrenQuerySchema, "query"),
    authenticate,
    storageController.listFolderChildren.bind(storageController)
);

storageRouter.get(
    "/:id/breadcrumbs",
    authenticate,
    storageController.getBreadcrumbs.bind(storageController)
);

storageRouter.get(
    "/:id/access-url",
    authenticate,
    fileAccessUrlLimiter,
    storageController.getFileAccessUrl.bind(storageController)
);

storageRouter.get(
    "/:id",
    authenticate,
    storageController.getNodeById.bind(storageController)
);

storageRouter.patch(
    "/:id/rename",
    validateRequest(renameNodeSchema),
    authenticate,
    storageController.renameNode.bind(storageController)
);

storageRouter.delete(
    "/:id",
    authenticate,
    deleteLimiter,
    storageController.deleteNode.bind(storageController)
);

export { storageRouter };