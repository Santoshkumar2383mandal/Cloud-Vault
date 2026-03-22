import { Request, Response, NextFunction } from "express";
import { authService } from "@/auth/auth.service";
import { AppError } from "@/common/errors/app-error";
import { successResponse } from "@/common/types/response.type";

export const signup = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password, fullName, role } = req.body;
    const result = await authService.register(email, password, fullName, role);
    res.status(201).json(successResponse("User registered successfully", result));
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    res.status(200).json(successResponse("Login successful", result));
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      return next(new AppError("Unauthorized", 401, "UNAUTHORIZED"));
    }

    const { oldPassword, newPassword } = req.body;
    const result = await authService.changePassword(req.user.userId, oldPassword, newPassword);
    res.status(200).json(successResponse(result.message));
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email } = req.body;
    const result = await authService.forgotPassword(email);
    res.status(200).json(successResponse(result.message));
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { token, password } = req.body;
    const result = await authService.resetPassword(token, password);
    res.status(200).json(successResponse(result.message));
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      return next(new AppError("Unauthorized", 401, "UNAUTHORIZED"));
    }

    const profile = await authService.getUserProfile(req.user.userId);
    res.status(200).json(successResponse("Profile retrieved", profile));
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      return next(new AppError("Unauthorized", 401, "UNAUTHORIZED"));
    }

    const { fullName } = req.body;
    const result = await authService.updateUserProfile(req.user.userId, { fullName });
    res.status(200).json(successResponse("Profile updated successfully", result));
  } catch (error) {
    next(error);
  }
};

export const logout = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    res.status(200).json(successResponse("Logged out successfully"));
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return next(new AppError("Refresh token is required", 400, "MISSING_REFRESH_TOKEN"));
    }

    const result = await authService.refreshToken(refreshToken);
    res.status(200).json(successResponse("Token refreshed successfully", result));
  } catch (error) {
    next(error);
  }
};

export const authController = {
  signup,
  login,
  changePassword,
  forgotPassword,
  resetPassword,
  getProfile,
  updateProfile,
  logout,
  refreshToken,
};
