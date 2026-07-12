import { Router } from 'express';
import { requirePermission, requireAdmin } from '../middleware/rbac';
import { prisma } from '../lib/prisma';
import { asyncHandler, ApiError } from '../lib/http';

const router = Router();

function companyId(req: any) {
  const id = req.user?.companyId;
  if (!id) throw new ApiError(403, 'Company context required');
  return id;
}

// Select shape returned to the client — never includes the stored password.
const SMTP_PUBLIC = { id: true, host: true, port: true, secure: true, username: true, fromEmail: true, fromName: true } as const;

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

// ─── SMTP config (admin only) ─────────────────────────────────────────────
// Credentials live with the ADMIN platform role, not a per-feature permission.

router.get('/smtp', requireAdmin, asyncHandler(async (req, res) => {
  const cid = companyId(req);
  const smtp = await prisma.smtpSettings.findUnique({ where: { companyId: cid }, select: SMTP_PUBLIC });
  res.json({ smtp: smtp ? { ...smtp, hasPassword: true } : null });
}));

router.put('/smtp', requireAdmin, asyncHandler(async (req, res) => {
  const cid = companyId(req);
  const { host, port, secure, username, password, fromEmail, fromName } = req.body ?? {};
  if (!host || !username || !fromEmail) throw new ApiError(400, 'host, username and fromEmail are required');

  const existing = await prisma.smtpSettings.findUnique({ where: { companyId: cid } });
  // Password is write-only: required on first save, optional (keep existing) on update.
  if (!existing && !password) throw new ApiError(400, 'password is required');

  const data = {
    host: String(host),
    port: port != null ? Number(port) : 587,
    secure: Boolean(secure),
    username: String(username),
    fromEmail: String(fromEmail),
    fromName: fromName ? String(fromName) : null,
    ...(password ? { password: String(password) } : {}),
  };

  const smtp = await prisma.smtpSettings.upsert({
    where: { companyId: cid },
    update: data,
    create: { companyId: cid, password: String(password), ...data },
    select: SMTP_PUBLIC,
  });
  res.json({ smtp: { ...smtp, hasPassword: true } });
}));

export default router;
