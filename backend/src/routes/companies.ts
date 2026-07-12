import { Router } from 'express';
import { auth } from '../auth';
import { prisma } from '../lib/prisma';
import { asyncHandler, ApiError } from '../lib/http';
import { createDefaultRoles } from '../lib/companyBootstrap';

const router = Router();

router.post('/signup', asyncHandler(async (req, res) => {
  const { companyName, adminName, adminEmail, password } = req.body;
  if (!companyName || !adminName || !adminEmail || !password) {
    throw new ApiError(400, 'companyName, adminName, adminEmail and password are required');
  }

  const existing = await prisma.user.findUnique({ where: { email: String(adminEmail).toLowerCase() } });
  if (existing) throw new ApiError(400, 'A user with this email already exists');

  const company = await prisma.company.create({
    data: {
      name: companyName,
      email: adminEmail,
      settings: { create: { name: companyName, email: adminEmail } },
    },
  });

  const roles = await createDefaultRoles(prisma, company.id);
  const signup = await auth.api.signUpEmail({ body: { email: String(adminEmail).toLowerCase(), password, name: adminName } });
  const createdUserId = signup.user?.id;
  if (!createdUserId) throw new ApiError(500, 'Signup failed');

  await prisma.user.update({
    where: { id: createdUserId },
    data: { platformRole: 'ADMIN', companyId: company.id, roleId: roles.Admin.id },
  });

  res.status(201).json({ companyId: company.id, userId: createdUserId });
}));

export default router;
