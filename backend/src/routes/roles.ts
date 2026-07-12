import { Router } from 'express';
import { requirePermission } from '../middleware/rbac';
import { prisma } from '../lib/prisma';
import { asyncHandler, ApiError, str } from '../lib/http';
import { ACTIONS, FEATURES } from '../lib/rbac';
import { syncSystemRolePermissions } from '../lib/companyBootstrap';

const router = Router();
function companyId(req: any) {
  const id = req.user?.companyId;
  if (!id) throw new ApiError(403, 'Company context required');
  return id;
}
function isValidPermission(feature: string, action: string) {
  return (FEATURES as readonly string[]).includes(feature) && (ACTIONS as readonly string[]).includes(action);
}

function isAdminRoleName(name: string | null | undefined) {
  return String(name || '').trim().toLowerCase() === 'admin';
}

router.get('/', requirePermission('ROLES', 'VIEW'), asyncHandler(async (req, res) => {
  const roles = await prisma.role.findMany({
    where: { companyId: companyId(req) },
    include: { permissions: true, _count: { select: { users: true } } },
    orderBy: [{ isSystem: 'desc' }, { name: 'asc' }],
  });
  res.json({ features: FEATURES, actions: ACTIONS, roles });
}));


router.post('/sync-system', requirePermission('ROLES', 'UPDATE'), asyncHandler(async (req, res) => {
  const roles = await syncSystemRolePermissions(prisma, companyId(req));
  res.json({ roles: Object.values(roles) });
}));

router.post('/', requirePermission('ROLES', 'CREATE'), asyncHandler(async (req, res) => {
  const cid = companyId(req);
  const { name, description } = req.body;
  if (!name) throw new ApiError(400, 'name is required');
  if (isAdminRoleName(name)) throw new ApiError(400, 'Admin role is fixed and already exists');
  const duplicate = await prisma.role.findFirst({ where: { companyId: cid, name: { equals: String(name).trim(), mode: 'insensitive' } } });
  if (duplicate) throw new ApiError(400, 'Role name already exists');
  const role = await prisma.role.create({ data: { companyId: cid, name, description: description || null } });
  const rows = FEATURES.flatMap((feature) => ACTIONS.map((action) => ({ roleId: role.id, feature, action, allowed: false })));
  await prisma.rolePermission.createMany({ data: rows });
  res.status(201).json(await prisma.role.findUnique({ where: { id: role.id }, include: { permissions: true } }));
}));

router.put('/:id', requirePermission('ROLES', 'UPDATE'), asyncHandler(async (req, res) => {
  const id = str(req.params.id)!;
  const existing = await prisma.role.findFirst({ where: { id, companyId: companyId(req) } });
  if (!existing) throw new ApiError(404, 'Role not found');
  if (isAdminRoleName(existing.name)) throw new ApiError(400, 'Admin role is fixed and cannot be changed');
  const { name, description } = req.body;
  if (name && isAdminRoleName(name)) throw new ApiError(400, 'Admin role is fixed and already exists');
  if (name) {
    const duplicate = await prisma.role.findFirst({ where: { companyId: companyId(req), name: { equals: String(name).trim(), mode: 'insensitive' }, NOT: { id } } });
    if (duplicate) throw new ApiError(400, 'Role name already exists');
  }
  const role = await prisma.role.update({ where: { id }, data: { ...(name ? { name } : {}), ...(description !== undefined ? { description: description || null } : {}) }, include: { permissions: true } });
  res.json(role);
}));

router.delete('/:id', requirePermission('ROLES', 'DELETE'), asyncHandler(async (req, res) => {
  const id = str(req.params.id)!;
  const existing = await prisma.role.findFirst({ where: { id, companyId: companyId(req) }, include: { _count: { select: { users: true } } } });
  if (!existing) throw new ApiError(404, 'Role not found');
  if (isAdminRoleName(existing.name)) throw new ApiError(400, 'Admin role is fixed and cannot be deleted');
  if (existing.isSystem) throw new ApiError(400, 'System roles cannot be deleted');
  if (existing._count.users > 0) throw new ApiError(400, 'Role has assigned users');
  await prisma.role.delete({ where: { id } });
  res.status(204).send();
}));

router.get('/:id/permissions', requirePermission('ROLES', 'VIEW'), asyncHandler(async (req, res) => {
  const role = await prisma.role.findFirst({ where: { id: str(req.params.id), companyId: companyId(req) }, include: { permissions: true } });
  if (!role) throw new ApiError(404, 'Role not found');
  res.json(role.permissions);
}));

router.put('/:id/permissions', requirePermission('ROLES', 'UPDATE'), asyncHandler(async (req, res) => {
  const id = str(req.params.id)!;
  const role = await prisma.role.findFirst({ where: { id, companyId: companyId(req) } });
  if (!role) throw new ApiError(404, 'Role not found');
  if (isAdminRoleName(role.name)) throw new ApiError(400, 'Admin role permissions are fixed and cannot be changed');
  const permissions = Array.isArray(req.body.permissions) ? req.body.permissions : [];

  for (const p of permissions) {
    if (!isValidPermission(p.feature, p.action)) throw new ApiError(400, 'Invalid permission');
    await prisma.rolePermission.upsert({
      where: { roleId_feature_action: { roleId: id, feature: p.feature, action: p.action } },
      update: { allowed: Boolean(p.allowed) },
      create: { roleId: id, feature: p.feature, action: p.action, allowed: Boolean(p.allowed) },
    });
  }
  res.json(await prisma.role.findUnique({ where: { id }, include: { permissions: true } }));
}));

export default router;
