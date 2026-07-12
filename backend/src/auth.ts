import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { prisma } from './lib/prisma';

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:4000',
  basePath: '/api/auth',
  emailAndPassword: { enabled: true },
  user: {
    additionalFields: {
      platformRole: {
        type: 'string',
        required: false,
        defaultValue: 'USER',
        input: false,
      },
      companyId: {
        type: 'string',
        required: false,
        input: false,
      },
      roleId: {
        type: 'string',
        required: false,
        input: false,
      },
    },
  },
  trustedOrigins: [process.env.CORS_ORIGIN || 'http://localhost:3000'],
});
