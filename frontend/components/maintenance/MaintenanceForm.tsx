'use client';

import { useEffect, useState } from 'react';
import { Controller, type Resolver, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { api, apiError } from '@/lib/api';
import { maintenanceSchema, type MaintenanceInput } from '@/lib/validations/maintenance';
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
import { Textarea } from '@/components/ui/textarea';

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
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<MaintenanceInput>({
    resolver: zodResolver(maintenanceSchema) as Resolver<MaintenanceInput>,
    defaultValues: { cost: 0 },
  });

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
                    {v.name} — {v.registrationNumber} ({v.status})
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
        <Input {...register('type')} placeholder="Engine / Tyre / Service" />
        {errors.type && <p className="entity-form__error">{errors.type.message}</p>}
      </div>
      <div>
        <Label>Description</Label>
        <Textarea rows={3} {...register('description')} />
      </div>
      <div>
        <Label>Cost (₹)</Label>
        <Input type="number" step="any" {...register('cost')} />
        {errors.cost && <p className="entity-form__error">{errors.cost.message}</p>}
      </div>
      <p className="text-xs text-slate-400 dark:text-slate-500">Creating a log sets the vehicle to IN_SHOP.</p>
      <div className="form-modal__footer">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          Create log
        </Button>
      </div>
    </form>
  );
}
