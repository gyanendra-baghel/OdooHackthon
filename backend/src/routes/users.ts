import { Router } from 'express';
import { requireAuth, requirePermission } from '../middleware/rbac';
import { prisma } from '../lib/prisma';
import { auth } from '../auth';
import { asyncHandler, ApiError, str } from '../lib/http';

const router = Router();

router.get('/me', requireAuth, asyncHandler(async (req, res) => {
  res.json(req.user);
}));

function companyId(req: any) {
  const id = req.user?.companyId;
  if (!id) throw new ApiError(403, 'Company context required');
  return id;
}

router.get('/', requirePermission('USERS', 'VIEW'), asyncHandler(async (req, res) => {
  const users = await prisma.user.findMany({
    where: { companyId: companyId(req) },
    select: { id: true, name: true, email: true, platformRole: true, companyId: true, roleId: true, role: { select: { name: true } }, createdAt: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(users);
}));

router.post('/', requirePermission('USERS', 'CREATE'), asyncHandler(async (req, res) => {
  const cid = companyId(req);
  const { name, email, password, roleId, platformRole } = req.body;
  if (!name || !email || !password || !roleId) throw new ApiError(400, 'name, email, password and roleId are required');
  const role = await prisma.role.findFirst({ where: { id: roleId, companyId: cid } });
  if (!role) throw new ApiError(400, 'Invalid role');
  const existing = await prisma.user.findUnique({ where: { email: String(email).toLowerCase() } });
  if (existing) throw new ApiError(400, 'A user with this email already exists');
  const signup = await auth.api.signUpEmail({ body: { email: String(email).toLowerCase(), password, name } });
  const id = signup.user?.id;
  if (!id) throw new ApiError(500, 'User creation failed');
  const user = await prisma.user.update({
    where: { id },
    data: { companyId: cid, roleId, platformRole: platformRole === 'ADMIN' ? 'ADMIN' : 'USER' },
    select: { id: true, name: true, email: true, platformRole: true, roleId: true, role: { select: { name: true } } },
  });
  res.status(201).json(user);
}));

router.put('/:id', requirePermission('USERS', 'UPDATE'), asyncHandler(async (req, res) => {
  const cid = companyId(req);
  const id = str(req.params.id)!;
  const existing = await prisma.user.findFirst({ where: { id, companyId: cid } });
  if (!existing) throw new ApiError(404, 'User not found');
  const { name, roleId, platformRole } = req.body;
  if (roleId) {
    const role = await prisma.role.findFirst({ where: { id: roleId, companyId: cid } });
    if (!role) throw new ApiError(400, 'Invalid role');
  }
  const user = await prisma.user.update({
    where: { id },
    data: { ...(name != null ? { name } : {}), ...(roleId != null ? { roleId } : {}), ...(platformRole != null ? { platformRole: platformRole === 'ADMIN' ? 'ADMIN' : 'USER' } : {}) },
    select: { id: true, name: true, email: true, platformRole: true, roleId: true, role: { select: { name: true } } },
  });
  res.json(user);
}));

router.put('/:id/role', requirePermission('USERS', 'UPDATE'), asyncHandler(async (req, res) => {
  const cid = companyId(req);
  const id = str(req.params.id)!;
  const { roleId } = req.body;
  const role = await prisma.role.findFirst({ where: { id: roleId, companyId: cid } });
  if (!role) throw new ApiError(400, 'Invalid role');
  const existing = await prisma.user.findFirst({ where: { id, companyId: cid } });
  if (!existing) throw new ApiError(404, 'User not found');
  const user = await prisma.user.update({ where: { id }, data: { roleId }, select: { id: true, name: true, email: true, platformRole: true, roleId: true, role: { select: { name: true } } } });
  res.json(user);
}));

router.delete('/:id', requirePermission('USERS', 'DELETE'), asyncHandler(async (req, res) => {
  const cid = companyId(req);
  const id = str(req.params.id)!;
  if (req.user?.id === id) throw new ApiError(400, 'You cannot delete your own user');
  const existing = await prisma.user.findFirst({ where: { id, companyId: cid } });
  if (!existing) throw new ApiError(404, 'User not found');
  await prisma.user.delete({ where: { id } });
  res.status(204).send();
}));

export default router;
