import { Router } from 'express';
import { requireRole } from '../middleware/rbac';
import { prisma } from '../lib/prisma';
import { asyncHandler, ApiError, str } from '../lib/http';

const router = Router();

const ROLES = ['FLEET_MANAGER', 'DISPATCHER', 'SAFETY_OFFICER', 'FINANCIAL_ANALYST'];

// GET /api/users  (Fleet Manager only)
router.get(
  '/',
  requireRole('FLEET_MANAGER'),
  asyncHandler(async (_req, res) => {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(users);
  })
);

// PUT /api/users/:id/role  (Fleet Manager only)
router.put(
  '/:id/role',
  requireRole('FLEET_MANAGER'),
  asyncHandler(async (req, res) => {
    const { role } = req.body;
    if (!ROLES.includes(role)) throw new ApiError(400, 'Invalid role');
    const user = await prisma.user.update({
      where: { id: str(req.params.id) },
      data: { role: role as any },
      select: { id: true, name: true, email: true, role: true },
    });
    res.json(user);
  })
);

export default router;
