'use client';

import { type Resolver, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { vehicleSchema, type VehicleInput } from '@/lib/validations/vehicle';
import type { Vehicle } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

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
    resolver: zodResolver(vehicleSchema) as Resolver<VehicleInput>,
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
          <Label>Registration Number</Label>
          <Input {...register('registrationNumber')} />
          {errors.registrationNumber && <p className="entity-form__error">{errors.registrationNumber.message}</p>}
        </div>
        <div>
          <Label>Name</Label>
          <Input {...register('name')} />
          {errors.name && <p className="entity-form__error">{errors.name.message}</p>}
        </div>
        <div>
          <Label>Type</Label>
          <Input {...register('type')} placeholder="Truck / Van / Mini" />
          {errors.type && <p className="entity-form__error">{errors.type.message}</p>}
        </div>
        <div>
          <Label>Region</Label>
          <Input {...register('region')} />
        </div>
        <div>
          <Label>Max Load Capacity (kg)</Label>
          <Input type="number" step="any" {...register('maxLoadCapacity')} />
          {errors.maxLoadCapacity && <p className="entity-form__error">{errors.maxLoadCapacity.message}</p>}
        </div>
        <div>
          <Label>Odometer (km)</Label>
          <Input type="number" step="any" {...register('odometer')} />
          {errors.odometer && <p className="entity-form__error">{errors.odometer.message}</p>}
        </div>
        <div>
          <Label>Acquisition Cost (₹)</Label>
          <Input type="number" step="any" {...register('acquisitionCost')} />
          {errors.acquisitionCost && <p className="entity-form__error">{errors.acquisitionCost.message}</p>}
        </div>
      </div>
      <div className="form-modal__footer">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {initial ? 'Save changes' : 'Create vehicle'}
        </Button>
      </div>
    </form>
  );
}
