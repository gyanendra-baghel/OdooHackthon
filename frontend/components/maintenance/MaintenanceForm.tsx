'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { api, apiError } from '@/lib/api';
import { maintenanceSchema, type MaintenanceInput } from '@/lib/validations/maintenance';
import type { Vehicle } from '@/lib/types';

export default function MaintenanceForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (data: MaintenanceInput) => Promise<void>;
  onCancel: () => void;
}) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loadErr, setLoadErr] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<MaintenanceInput>({ resolver: zodResolver(maintenanceSchema) as any, defaultValues: { cost: 0 } });

  useEffect(() => {
    api
      .get<Vehicle[]>('/vehicles')
      .then((r) => setVehicles(r.data.filter((v) => v.status !== 'RETIRED')))
      .catch((e) => setLoadErr(apiError(e)));
  }, []);

  return (
    <form className="entity-form" onSubmit={handleSubmit(onSubmit)}>
      {loadErr && <p className="entity-form__error">{loadErr}</p>}
      <div>
        <label>Vehicle</label>
        <select {...register('vehicleId')}>
          <option value="">Select vehicle</option>
          {vehicles.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name} — {v.registrationNumber} ({v.status})
            </option>
          ))}
        </select>
        {errors.vehicleId && <p className="entity-form__error">{errors.vehicleId.message}</p>}
      </div>
      <div>
        <label>Type</label>
        <input {...register('type')} placeholder="Engine / Tyre / Service" />
        {errors.type && <p className="entity-form__error">{errors.type.message}</p>}
      </div>
      <div>
        <label>Description</label>
        <textarea rows={3} {...register('description')} />
      </div>
      <div>
        <label>Cost (₹)</label>
        <input type="number" step="any" {...register('cost')} />
        {errors.cost && <p className="entity-form__error">{errors.cost.message}</p>}
      </div>
      <p className="text-xs text-slate-400">Creating a log sets the vehicle to IN_SHOP.</p>
      <div className="form-modal__footer">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          Create log
        </button>
      </div>
    </form>
  );
}
