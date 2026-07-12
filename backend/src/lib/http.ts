import { Request, Response, NextFunction } from 'express';

// Coerce an Express query/param value (string | string[] | ParsedQs) to a plain string.
export const str = (v: unknown): string | undefined =>
  v == null ? undefined : String(Array.isArray(v) ? v[0] : v);

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// Wrap async controllers so thrown errors reach the global error handler.
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
