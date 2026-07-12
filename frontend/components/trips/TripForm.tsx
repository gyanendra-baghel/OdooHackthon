'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { api, apiError } from '@/lib/api';
import { tripSchema, type TripInput } from '@/lib/validations/trip';
import type { Driver, Vehicle } from '@/lib/types';

interface Props {
  onSubmit: (data: TripInput) => Promise<void>;
  onCancel: () => void;
}

export default function TripForm({ onSubmit, onCancel }: Props) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loadErr, setLoadErr] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TripInput>({ resolver: zodResolver(tripSchema) as any });

  useEffect(() => {
    Promise.all([api.get<Vehicle[]>('/vehicles/available'), api.get<Driver[]>('/drivers/available')])
      .then(([v, d]) => {
        setVehicles(v.data);
        setDrivers(d.data);
      })
      .catch((e) => setLoadErr(apiError(e)));
  }, []);

  const selectedVehicleId = watch('vehicleId');
  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId);

  const guardedSubmit = async (data: TripInput) => {
    // Client-side pre-check for Rule 6 (cargo <= capacity).
    if (selectedVehicle && data.cargoWeight > selectedVehicle.maxLoadCapacity) {
      setError('cargoWeight', { message: `Exceeds capacity (${selectedVehicle.maxLoadCapacity} kg)` });
      return;
    }
    await onSubmit(data);
  };

  return (
    <form className="entity-form" onSubmit={handleSubmit(guardedSubmit)}>
      {loadErr && <p className="entity-form__error">{loadErr}</p>}
      <div className="form-grid">
        <div>
          <label>Source</label>
          <input {...register('source')} />
          {errors.source && <p className="entity-form__error">{errors.source.message}</p>}
        </div>
        <div>
          <label>Destination</label>
          <input {...register('destination')} />
          {errors.destination && <p className="entity-form__error">{errors.destination.message}</p>}
        </div>
        <div>
          <label>Vehicle (available only)</label>
          <select {...register('vehicleId')}>
            <option value="">Select vehicle</option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} — {v.registrationNumber} ({v.maxLoadCapacity} kg)
              </option>
            ))}
          </select>
          {errors.vehicleId && <p className="entity-form__error">{errors.vehicleId.message}</p>}
        </div>
        <div>
          <label>Driver (available only)</label>
          <select {...register('driverId')}>
            <option value="">Select driver</option>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} — {d.licenseNumber}
              </option>
            ))}
          </select>
          {errors.driverId && <p className="entity-form__error">{errors.driverId.message}</p>}
        </div>
        <div>
          <label>Cargo Weight (kg)</label>
          <input type="number" step="any" {...register('cargoWeight')} />
          {errors.cargoWeight && <p className="entity-form__error">{errors.cargoWeight.message}</p>}
        </div>
        <div>
          <label>Planned Distance (km)</label>
          <input type="number" step="any" {...register('plannedDistance')} />
          {errors.plannedDistance && <p className="entity-form__error">{errors.plannedDistance.message}</p>}
        </div>
        <div>
          <label>Revenue (₹)</label>
          <input type="number" step="any" {...register('revenue')} />
        </div>
      </div>
      <div className="form-modal__footer">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          Create trip (Draft)
        </button>
      </div>
    </form>
  );
}
