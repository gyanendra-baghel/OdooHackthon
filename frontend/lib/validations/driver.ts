import { z } from 'zod';

export const driverSchema = z.object({
  name: z.string().min(1, 'Required'),
  licenseNumber: z.string().min(1, 'Required'),
  licenseCategory: z.string().min(1, 'Required'),
  licenseExpiry: z.string().min(1, 'Required'),
  contactNumber: z.string().min(1, 'Required'),
  safetyScore: z.coerce.number().min(0).max(100).optional(),
});

export type DriverInput = z.infer<typeof driverSchema>;
