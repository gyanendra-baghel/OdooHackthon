'use client';

import { useEffect, useState } from 'react';
import { Controller, type Resolver, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { api, apiError } from '@/lib/api';
import { tripSchema, type TripInput } from '@/lib/validations/trip';
import type { Driver, Vehicle } from '@/lib/types';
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
    control,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TripInput>({ resolver: zodResolver(tripSchema) as Resolver<TripInput> });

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
          <Label>Source</Label>
          <Input {...register('source')} />
          {errors.source && <p className="entity-form__error">{errors.source.message}</p>}
        </div>
        <div>
          <Label>Destination</Label>
          <Input {...register('destination')} />
          {errors.destination && <p className="entity-form__error">{errors.destination.message}</p>}
        </div>
        <div>
          <Label>Vehicle (available only)</Label>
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
                      {v.name} — {v.registrationNumber} ({v.maxLoadCapacity} kg)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.vehicleId && <p className="entity-form__error">{errors.vehicleId.message}</p>}
        </div>
        <div>
          <Label>Driver (available only)</Label>
          <Controller
            control={control}
            name="driverId"
            render={({ field }) => (
              <Select value={field.value || ''} onValueChange={field.onChange}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select driver" />
                </SelectTrigger>
                <SelectContent>
                  {drivers.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name} — {d.licenseNumber}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.driverId && <p className="entity-form__error">{errors.driverId.message}</p>}
        </div>
        <div>
          <Label>Cargo Weight (kg)</Label>
          <Input type="number" step="any" {...register('cargoWeight')} />
          {errors.cargoWeight && <p className="entity-form__error">{errors.cargoWeight.message}</p>}
        </div>
        <div>
          <Label>Planned Distance (km)</Label>
          <Input type="number" step="any" {...register('plannedDistance')} />
          {errors.plannedDistance && <p className="entity-form__error">{errors.plannedDistance.message}</p>}
        </div>
        <div>
          <Label>Revenue (₹)</Label>
          <Input type="number" step="any" {...register('revenue')} />
        </div>
      </div>
      <div className="form-modal__footer">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          Create trip (Draft)
        </Button>
      </div>
    </form>
  );
}
