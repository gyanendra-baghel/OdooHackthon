import { z } from 'zod';

export const userCreateSchema = z.object({
  name: z.string().min(1, 'Required'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  roleId: z.string().min(1, 'Select a role'),
  platformRole: z.enum(['ADMIN', 'USER']),
});

export const userUpdateSchema = z.object({
  name: z.string().min(1, 'Required'),
  email: z.string().email('Enter a valid email'),
  password: z.string().optional(),
  roleId: z.string().min(1, 'Select a role'),
  platformRole: z.enum(['ADMIN', 'USER']),
});

export type UserCreateInput = z.infer<typeof userCreateSchema>;
export type UserUpdateInput = z.infer<typeof userUpdateSchema>;
export type UserFormInput = UserCreateInput | UserUpdateInput;
