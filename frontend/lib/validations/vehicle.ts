import { z } from 'zod';

export const vehicleSchema = z.object({
  registrationNumber: z.string().min(1, 'Required'),
  name: z.string().min(1, 'Required'),
  type: z.string().min(1, 'Required'),
  maxLoadCapacity: z.coerce.number().positive('Must be > 0'),
  odometer: z.coerce.number().min(0, 'Must be >= 0'),
  acquisitionCost: z.coerce.number().min(0, 'Must be >= 0'),
  region: z.string().optional(),
});

export type VehicleInput = z.infer<typeof vehicleSchema>;
