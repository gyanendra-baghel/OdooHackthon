import { Router } from 'express';
import { requirePermission } from '../middleware/rbac';
import { prisma } from '../lib/prisma';
import { asyncHandler, ApiError } from '../lib/http';

const router = Router();

function companyId(req: any) {
  const id = req.user?.companyId;
  if (!id) throw new ApiError(403, 'Company context required');
  return id;
}

router.get('/', requirePermission('SETTINGS', 'VIEW'), asyncHandler(async (req, res) => {
  const cid = companyId(req);
  const [company, settings] = await Promise.all([
    prisma.company.findUnique({ where: { id: cid } }),
    prisma.companySettings.findUnique({ where: { companyId: cid } }),
  ]);
  if (!company) throw new ApiError(404, 'Company not found');
  res.json({ company, settings });
}));

router.put('/', requirePermission('SETTINGS', 'UPDATE'), asyncHandler(async (req, res) => {
  const cid = companyId(req);
  const { name, email } = req.body;
  if (!name) throw new ApiError(400, 'name is required');
  const [company, settings] = await prisma.$transaction([
    prisma.company.update({ where: { id: cid }, data: { name, email: email || null } }),
    prisma.companySettings.upsert({
      where: { companyId: cid },
      update: { name, email: email || null },
      create: { companyId: cid, name, email: email || null },
    }),
  ]);
  res.json({ company, settings });
}));

export default router;
