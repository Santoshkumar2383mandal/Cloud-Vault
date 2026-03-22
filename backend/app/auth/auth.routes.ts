import { Router, Request, Response, NextFunction } from 'express';
import { handleValidationErrors } from '@/common/middleware/validation';
import { authController } from './auth.controller';
import {
  signupValidation,
  loginValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  changePasswordValidation,
  updateProfileValidation,
} from './auth.validator';
import { authenticate } from '@/common';
import {
  loginLimiter,
  signupLimiter,
  forgotPasswordLimiter,
  refreshTokenLimiter,
  changePasswordLimiter,
} from '@/common/middleware/rateLimiter';

const router = Router();

// Public routes — validation first, then rate-limiting
router.post(
  '/signup',
  signupValidation,
  handleValidationErrors,
  signupLimiter,
  (req: Request, res: Response, next: NextFunction) => authController.signup(req, res, next)
);

router.post(
  '/login',
  loginValidation,
  handleValidationErrors,
  loginLimiter,
  (req: Request, res: Response, next: NextFunction) => authController.login(req, res, next)
);

router.post(
  '/forgot-password',
  forgotPasswordValidation,
  handleValidationErrors,
  forgotPasswordLimiter,
  (req: Request, res: Response, next: NextFunction) => authController.forgotPassword(req, res, next)
);

router.post(
  '/reset-password',
  resetPasswordValidation,
  handleValidationErrors,
  forgotPasswordLimiter,
  (req: Request, res: Response, next: NextFunction) => authController.resetPassword(req, res, next)
);

router.post('/refresh-token', refreshTokenLimiter, (req: Request, res: Response, next: NextFunction) =>
  authController.refreshToken(req, res, next)
);

// Protected routes — validation → authenticate → rateLimiter → controller
router.get('/profile', authenticate, (req: Request, res: Response, next: NextFunction) =>
  authController.getProfile(req, res, next)
);

router.put(
  '/profile',
  updateProfileValidation,
  handleValidationErrors,
  authenticate,
  (req: Request, res: Response, next: NextFunction) => authController.updateProfile(req, res, next)
);

router.post(
  '/change-password',
  changePasswordValidation,
  handleValidationErrors,
  authenticate,
  changePasswordLimiter,
  (req: Request, res: Response, next: NextFunction) => authController.changePassword(req, res, next)
);

router.post('/logout', authenticate, (req: Request, res: Response, next: NextFunction) =>
  authController.logout(req, res, next)
);

export default router;