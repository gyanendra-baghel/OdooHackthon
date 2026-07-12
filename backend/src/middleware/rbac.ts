import { Request, Response, NextFunction } from 'express';
import { fromNodeHeaders } from 'better-auth/node';
import { auth } from '../auth';
import { prisma } from '../lib/prisma';
import { permissionKey, normalizePermissions, PermissionAction, PermissionFeature } from '../lib/rbac';

async function loadSessionUser(req: Request) {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      company: true,
      role: { include: { permissions: true } },
    },
  });
  if (!user) return null;

  const permissions = user.platformRole === 'SUPER_ADMIN'
    ? ['*:*']
    : normalizePermissions(user.role?.permissions || []);

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    platformRole: user.platformRole,
    companyId: user.companyId,
    roleId: user.roleId,
    roleName: user.role?.name || null,
    permissions,
  };
}

export const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await loadSessionUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Unauthorized' });
  }
};

export const requireAdmin = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await loadSessionUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    if (user.platformRole !== 'ADMIN' && user.platformRole !== 'SUPER_ADMIN') {
      return res.status(403).json({ error: 'Forbidden' });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Unauthorized' });
  }
};

export const requirePermission =
  (feature: PermissionFeature, action: PermissionAction) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await loadSessionUser(req);
      if (!user) return res.status(401).json({ error: 'Unauthorized' });
      if (user.platformRole !== 'SUPER_ADMIN' && !user.companyId) {
        return res.status(403).json({ error: 'Company context required' });
      }
      const allowed =
        user.platformRole === 'SUPER_ADMIN' ||
        user.permissions.includes(permissionKey(feature, action));
      if (!allowed) return res.status(403).json({ error: 'Forbidden' });
      req.user = user;
      next();
    } catch {
      return res.status(401).json({ error: 'Unauthorized' });
    }
  };
