import type { Request, Response } from "express";
import {
  createFileNodeSchema,
  createFolderSchema,
  generateUploadSignatureSchema,
  listChildrenQuerySchema,
  renameNodeSchema,
} from "./storage.schemas";
import { storageService } from "./storage.service";
import { recentService } from "../recent/recent.service";
import { catchAsync } from "../common/helpers/validators";

type AuthenticatedRequestUser = {
  userId: string;
  role: "ADMIN" | "USER";
};

type AuthenticatedRequest = Request & {
  user: AuthenticatedRequestUser;
};

class StorageController {
  public createFolder = catchAsync(async (req: Request, res: Response) => {
    const authenticatedReq = req as AuthenticatedRequest;
    const parsedBody = createFolderSchema.parse(req.body);

    const folder = await storageService.createFolder(
      {
        userId: authenticatedReq.user.userId,
        role: authenticatedReq.user.role,
      },
      {
        name: parsedBody.name,
        parentId: parsedBody.parentId,
      }
    );

    res.status(201).json({
      success: true,
      message: "Folder created successfully",
      data: folder,
    });
  });

  public generateUploadSignature = catchAsync(async (req: Request, res: Response) => {
    const authenticatedReq = req as AuthenticatedRequest;
    const parsedBody = generateUploadSignatureSchema.parse(req.body);

    const result = await storageService.generateUploadSignature(
      {
        userId: authenticatedReq.user.userId,
        role: authenticatedReq.user.role,
      },
      {
        fileName: parsedBody.fileName,
        folderId: parsedBody.folderId,
        mimeType: parsedBody.mimeType,
      }
    );

    res.status(200).json({
      success: true,
      message: "Upload signature generated successfully",
      data: result,
    });
  });

  public createFileNode = catchAsync(async (req: Request, res: Response) => {
    const authenticatedReq = req as AuthenticatedRequest;
    const parsedBody = createFileNodeSchema.parse(req.body);

    const fileNode = await storageService.createFileNode(
      {
        userId: authenticatedReq.user.userId,
        role: authenticatedReq.user.role,
      },
      {
        name: parsedBody.name,
        parentId: parsedBody.parentId,
        mimeType: parsedBody.mimeType,
        size: parsedBody.size,
        extension: parsedBody.extension,
        cloudinaryPublicId: parsedBody.cloudinaryPublicId,
        cloudinaryResourceType: parsedBody.cloudinaryResourceType,
      }
    );

    recentService.recordActivity(authenticatedReq.user.userId, fileNode.id, "UPLOADED").catch((err: unknown) => {
      console.error("[RecentService] Failed to record upload activity:", err);
    });

    res.status(201).json({
      success: true,
      message: "File created successfully",
      data: fileNode,
    });
  });

  public getNodeById = catchAsync(async (req: Request, res: Response) => {
    const authenticatedReq = req as AuthenticatedRequest;
    const nodeId = req.params.id;

    const node = await storageService.getNodeById(
      {
        userId: authenticatedReq.user.userId,
        role: authenticatedReq.user.role,
      },
      nodeId
    );

    if (node.type === "FILE") {
      recentService.recordActivity(authenticatedReq.user.userId, node.id, "OPENED").catch((err: unknown) => {
        console.error("[RecentService] Failed to record open activity:", err);
      });
    }

    res.status(200).json({
      success: true,
      message: "Node fetched successfully",
      data: node,
    });
  });

  public getBreadcrumbs = catchAsync(async (req: Request, res: Response) => {
    const authenticatedReq = req as AuthenticatedRequest;
    const nodeId = req.params.id;

    const breadcrumbs = await storageService.getBreadcrumbs(
      {
        userId: authenticatedReq.user.userId,
        role: authenticatedReq.user.role,
      },
      nodeId
    );

    res.status(200).json({
      success: true,
      message: "Breadcrumbs fetched successfully",
      data: breadcrumbs,
    });
  });

  public listRootChildren = catchAsync(async (req: Request, res: Response) => {
    const authenticatedReq = req as AuthenticatedRequest;
    const parsedQuery = listChildrenQuerySchema.parse(req.query);

    const result = await storageService.listChildren(
      {
        userId: authenticatedReq.user.userId,
        role: authenticatedReq.user.role,
      },
      null,
      {
        page: parsedQuery.page,
        limit: parsedQuery.limit,
        adminView: parsedQuery.adminView,
      }
    );

    res.status(200).json({
      success: true,
      message: "Root children fetched successfully",
      data: result,
    });
  });

  public listFolderChildren = catchAsync(async (req: Request, res: Response) => {
    const authenticatedReq = req as AuthenticatedRequest;
    const parentId = req.params.id;
    const parsedQuery = listChildrenQuerySchema.parse(req.query);

    const result = await storageService.listChildren(
      {
        userId: authenticatedReq.user.userId,
        role: authenticatedReq.user.role,
      },
      parentId,
      {
        page: parsedQuery.page,
        limit: parsedQuery.limit,
        adminView: parsedQuery.adminView,
      }
    );

    res.status(200).json({
      success: true,
      message: "Folder children fetched successfully",
      data: result,
    });
  });

  public renameNode = catchAsync(async (req: Request, res: Response) => {
    const authenticatedReq = req as AuthenticatedRequest;
    const nodeId = req.params.id;
    const parsedBody = renameNodeSchema.parse(req.body);

    const updatedNode = await storageService.renameNode(
      {
        userId: authenticatedReq.user.userId,
        role: authenticatedReq.user.role,
      },
      nodeId,
      {
        name: parsedBody.name,
      }
    );

    if (updatedNode.type === "FILE") {
      recentService.recordActivity(authenticatedReq.user.userId, updatedNode.id, "MODIFIED").catch((err: unknown) => {
        console.error("[RecentService] Failed to record modify activity:", err);
      });
    }

    res.status(200).json({
      success: true,
      message: "Node renamed successfully",
      data: updatedNode,
    });
  });

  public deleteNode = catchAsync(async (req: Request, res: Response) => {
    const authenticatedReq = req as AuthenticatedRequest;
    const nodeId = req.params.id;

    const result = await storageService.deleteNode(
      {
        userId: authenticatedReq.user.userId,
        role: authenticatedReq.user.role,
      },
      nodeId
    );

    res.status(200).json({
      success: true,
      message: "Node moved to trash successfully",
      data: result,
    });
  });

  public getFileAccessUrl = catchAsync(async (req: Request, res: Response) => {
    const authenticatedReq = req as AuthenticatedRequest;
    const nodeId = req.params.id;

    const result = await storageService.getFileAccessUrl(
      {
        userId: authenticatedReq.user.userId,
        role: authenticatedReq.user.role,
      },
      nodeId
    );

    recentService.recordActivity(authenticatedReq.user.userId, nodeId, "OPENED").catch((err: unknown) => {
      console.error("[RecentService] Failed to record open activity:", err);
    });

    res.status(200).json({
      success: true,
      message: "File access URL generated successfully",
      data: result,
    });
  });
}

export const storageController = new StorageController();