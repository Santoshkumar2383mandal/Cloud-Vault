import type { Request, Response, NextFunction, RequestHandler } from 'express';
import validator from 'validator';

/**
 * Type for an async Express request handler.
 * Matches the standard RequestHandler signature but returns a Promise.
 */
type AsyncRequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<void | Response>;

/**
 * Wraps an async route handler so that any unhandled promise rejection
 * is forwarded to Express's next(error) for centralised error handling.
 * This avoids raw try/catch blocks in every controller method.
 */
export const catchAsync = (fn: AsyncRequestHandler): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export const sanitizeEmail = (email: string): string => {
  return validator.normalizeEmail(email) || email.toLowerCase();
};
