import { Request, Response, NextFunction } from 'express';
import { fromNodeHeaders } from 'better-auth/node';
import { auth } from '../auth';

// Attach session user if authenticated; 401 if none.
export const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
    if (!session) return res.status(401).json({ error: 'Unauthorized' });
    req.user = session.user as any;
    next();
  } catch {
    return res.status(401).json({ error: 'Unauthorized' });
  }
};

// Require one of the given roles. Implies authentication.
export const requireRole =
  (...roles: string[]) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
      if (!session) return res.status(401).json({ error: 'Unauthorized' });
      const role = (session.user as any).role as string;
      if (!roles.includes(role)) return res.status(403).json({ error: 'Forbidden' });
      req.user = session.user as any;
      next();
    } catch {
      return res.status(401).json({ error: 'Unauthorized' });
    }
  };
