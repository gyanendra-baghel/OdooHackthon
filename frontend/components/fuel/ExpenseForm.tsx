'use client';

import { useEffect, useState } from 'react';
import { Controller, type Resolver, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { api, apiError } from '@/lib/api';
import { expenseSchema, type ExpenseInput } from '@/lib/validations/fuel';
import { EXPENSE_TYPES } from '@/lib/utils';
import type { Vehicle } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function ExpenseForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (data: ExpenseInput) => Promise<void>;
  onCancel: () => void;
}) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [err, setErr] = useState('');
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ExpenseInput>({
    resolver: zodResolver(expenseSchema) as Resolver<ExpenseInput>,
    defaultValues: { type: 'TOLL', date: new Date().toISOString().slice(0, 10) },
  });

  useEffect(() => {
    api.get<Vehicle[]>('/vehicles/lookup').then((r) => setVehicles(r.data)).catch((e) => setErr(apiError(e)));
  }, []);

  return (
    <form className="entity-form" onSubmit={handleSubmit(onSubmit)}>
      {err && <p className="entity-form__error">{err}</p>}
      <div className="form-grid">
        <div>
          <Label>Vehicle</Label>
          <Controller
            control={control}
            name="vehicleId"
            render={({ field }) => (
              <Select value={field.value || ''} onValueChange={field.onChange}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select vehicle" />
                </SelectTrigger>
                <SelectContent>
                  {vehicles.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      {v.name} — {v.registrationNumber}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.vehicleId && <p className="entity-form__error">{errors.vehicleId.message}</p>}
        </div>
        <div>
          <Label>Type</Label>
          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {EXPENSE_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div>
          <Label>Amount (₹)</Label>
          <Input type="number" step="any" {...register('amount')} />
          {errors.amount && <p className="entity-form__error">{errors.amount.message}</p>}
        </div>
        <div>
          <Label>Date</Label>
          <Input type="date" {...register('date')} />
          {errors.date && <p className="entity-form__error">{errors.date.message}</p>}
        </div>
      </div>
      <div>
        <Label>Description</Label>
        <Input {...register('description')} />
      </div>
      <div className="form-modal__footer">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          Add expense
        </Button>
      </div>
    </form>
  );
}
