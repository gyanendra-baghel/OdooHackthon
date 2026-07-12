import { z } from 'zod';

export const tripSchema = z.object({
  source: z.string().min(1, 'Required'),
  destination: z.string().min(1, 'Required'),
  vehicleId: z.string().min(1, 'Select a vehicle'),
  driverId: z.string().min(1, 'Select a driver'),
  cargoWeight: z.coerce.number().positive('Must be > 0'),
  plannedDistance: z.coerce.number().positive('Must be > 0'),
  revenue: z.coerce.number().min(0).optional(),
});

export type TripInput = z.infer<typeof tripSchema>;
