import { z } from 'zod';

export const fuelSchema = z.object({
  vehicleId: z.string().min(1, 'Select a vehicle'),
  liters: z.coerce.number().positive('Must be > 0'),
  cost: z.coerce.number().min(0, 'Must be >= 0'),
  date: z.string().min(1, 'Required'),
});
export type FuelInput = z.infer<typeof fuelSchema>;

export const expenseSchema = z.object({
  vehicleId: z.string().min(1, 'Select a vehicle'),
  type: z.enum(['TOLL', 'MAINTENANCE', 'FUEL', 'OTHER']),
  amount: z.coerce.number().positive('Must be > 0'),
  description: z.string().optional(),
  date: z.string().min(1, 'Required'),
});
export type ExpenseInput = z.infer<typeof expenseSchema>;
