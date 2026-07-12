'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { api, apiError } from '@/lib/api';
import { fuelSchema, type FuelInput } from '@/lib/validations/fuel';
import type { Vehicle } from '@/lib/types';

export default function FuelLogForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (data: FuelInput) => Promise<void>;
  onCancel: () => void;
}) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [err, setErr] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FuelInput>({
    resolver: zodResolver(fuelSchema) as any,
    defaultValues: { date: new Date().toISOString().slice(0, 10) },
  });

  useEffect(() => {
    api.get<Vehicle[]>('/vehicles').then((r) => setVehicles(r.data)).catch((e) => setErr(apiError(e)));
  }, []);

  return (
    <form className="entity-form" onSubmit={handleSubmit(onSubmit)}>
      {err && <p className="entity-form__error">{err}</p>}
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
      <div className="form-grid">
        <div>
          <label>Liters</label>
          <input type="number" step="any" {...register('liters')} />
          {errors.liters && <p className="entity-form__error">{errors.liters.message}</p>}
        </div>
        <div>
          <label>Cost (₹)</label>
          <input type="number" step="any" {...register('cost')} />
          {errors.cost && <p className="entity-form__error">{errors.cost.message}</p>}
        </div>
      </div>
      <div>
        <label>Date</label>
        <input type="date" {...register('date')} />
        {errors.date && <p className="entity-form__error">{errors.date.message}</p>}
      </div>
      <div className="form-modal__footer">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          Add fuel log
        </button>
      </div>
    </form>
  );
}
