import 'express';
import { PlatformRole } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        name: string;
        platformRole: PlatformRole;
        companyId: string | null;
        roleId: string | null;
        roleName: string | null;
        permissions: string[];
      };
    }
  }
}

export {};
