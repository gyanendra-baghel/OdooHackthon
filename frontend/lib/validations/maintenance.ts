import { z } from 'zod';

export const maintenanceSchema = z.object({
  vehicleId: z.string().min(1, 'Select a vehicle'),
  type: z.string().min(1, 'Required'),
  description: z.string().optional(),
  cost: z.coerce.number().min(0, 'Must be >= 0'),
});

export type MaintenanceInput = z.infer<typeof maintenanceSchema>;
