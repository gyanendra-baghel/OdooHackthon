import { PrismaClient } from '@prisma/client';
import { ACTIONS, DEFAULT_ROLE_PERMISSIONS, FEATURES } from './rbac';

export async function syncSystemRolePermissions(prisma: PrismaClient, companyId: string) {
  const roles: Record<string, { id: string; name: string }> = {};

  for (const [name, grants] of Object.entries(DEFAULT_ROLE_PERMISSIONS)) {
    const role = await prisma.role.upsert({
      where: { companyId_name: { companyId, name } },
      update: { isSystem: true },
      create: { companyId, name, isSystem: true },
      select: { id: true, name: true },
    });
    roles[name] = role;

    for (const feature of FEATURES) {
      for (const action of ACTIONS) {
        const allowed = grants[feature]?.includes(action) || false;
        await prisma.rolePermission.upsert({
          where: { roleId_feature_action: { roleId: role.id, feature, action } },
          update: { allowed },
          create: { roleId: role.id, feature, action, allowed },
        });
      }
    }
  }

  return roles;
}

export async function createDefaultRoles(prisma: PrismaClient, companyId: string) {
  return syncSystemRolePermissions(prisma, companyId);
}
