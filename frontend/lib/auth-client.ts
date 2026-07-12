import { createAuthClient } from 'better-auth/react';
import { inferAdditionalFields } from 'better-auth/client/plugins';

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_AUTH_URL || 'http://localhost:4000',
  fetchOptions: { credentials: 'include' },
  plugins: [
    inferAdditionalFields({
      user: {
        platformRole: { type: 'string' },
        companyId: { type: 'string' },
        roleId: { type: 'string' },
      },
    }),
  ],
});

export const { signIn, signOut, signUp, useSession } = authClient;
