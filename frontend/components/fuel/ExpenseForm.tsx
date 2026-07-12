'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { api, apiError } from '@/lib/api';
import { expenseSchema, type ExpenseInput } from '@/lib/validations/fuel';
import { EXPENSE_TYPES } from '@/lib/utils';
import type { Vehicle } from '@/lib/types';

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
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ExpenseInput>({
    resolver: zodResolver(expenseSchema) as any,
    defaultValues: { type: 'TOLL', date: new Date().toISOString().slice(0, 10) },
  });

  useEffect(() => {
    api.get<Vehicle[]>('/vehicles').then((r) => setVehicles(r.data)).catch((e) => setErr(apiError(e)));
  }, []);

  return (
    <form className="entity-form" onSubmit={handleSubmit(onSubmit)}>
      {err && <p className="entity-form__error">{err}</p>}
      <div className="form-grid">
        <div>
          <label>Vehicle</label>
          <select {...register('vehicleId')}>
            <option value="">Select vehicle</option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} — {v.registrationNumber}
              </option>
            ))}
          </select>
          {errors.vehicleId && <p className="entity-form__error">{errors.vehicleId.message}</p>}
        </div>
        <div>
          <label>Type</label>
          <select {...register('type')}>
            {EXPENSE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label>Amount (₹)</label>
          <input type="number" step="any" {...register('amount')} />
          {errors.amount && <p className="entity-form__error">{errors.amount.message}</p>}
        </div>
        <div>
          <label>Date</label>
          <input type="date" {...register('date')} />
          {errors.date && <p className="entity-form__error">{errors.date.message}</p>}
        </div>
      </div>
      <div>
        <label>Description</label>
        <input {...register('description')} />
      </div>
      <div className="form-modal__footer">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          Add expense
        </button>
      </div>
    </form>
  );
}
