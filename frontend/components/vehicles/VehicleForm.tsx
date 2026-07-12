'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { vehicleSchema, type VehicleInput } from '@/lib/validations/vehicle';
import type { Vehicle } from '@/lib/types';

interface Props {
  initial?: Vehicle;
  onSubmit: (data: VehicleInput) => Promise<void>;
  onCancel: () => void;
}

export default function VehicleForm({ initial, onSubmit, onCancel }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<VehicleInput>({
    resolver: zodResolver(vehicleSchema) as any,
    defaultValues: initial
      ? {
          registrationNumber: initial.registrationNumber,
          name: initial.name,
          type: initial.type,
          maxLoadCapacity: initial.maxLoadCapacity,
          odometer: initial.odometer,
          acquisitionCost: initial.acquisitionCost,
          region: initial.region ?? '',
        }
      : { odometer: 0 },
  });

  return (
    <form className="entity-form" onSubmit={handleSubmit(onSubmit)}>
      <div className="form-grid">
        <div>
          <label>Registration Number</label>
          <input {...register('registrationNumber')} />
          {errors.registrationNumber && <p className="entity-form__error">{errors.registrationNumber.message}</p>}
        </div>
        <div>
          <label>Name</label>
          <input {...register('name')} />
          {errors.name && <p className="entity-form__error">{errors.name.message}</p>}
        </div>
        <div>
          <label>Type</label>
          <input {...register('type')} placeholder="Truck / Van / Mini" />
          {errors.type && <p className="entity-form__error">{errors.type.message}</p>}
        </div>
        <div>
          <label>Region</label>
          <input {...register('region')} />
        </div>
        <div>
          <label>Max Load Capacity (kg)</label>
          <input type="number" step="any" {...register('maxLoadCapacity')} />
          {errors.maxLoadCapacity && <p className="entity-form__error">{errors.maxLoadCapacity.message}</p>}
        </div>
        <div>
          <label>Odometer (km)</label>
          <input type="number" step="any" {...register('odometer')} />
          {errors.odometer && <p className="entity-form__error">{errors.odometer.message}</p>}
        </div>
        <div>
          <label>Acquisition Cost (₹)</label>
          <input type="number" step="any" {...register('acquisitionCost')} />
          {errors.acquisitionCost && <p className="entity-form__error">{errors.acquisitionCost.message}</p>}
        </div>
      </div>
      <div className="form-modal__footer">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          {initial ? 'Save changes' : 'Create vehicle'}
        </button>
      </div>
    </form>
  );
}
