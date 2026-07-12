'use client';

import { type Resolver, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { driverSchema, type DriverInput } from '@/lib/validations/driver';
import type { Driver } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Props {
  initial?: Driver;
  onSubmit: (data: DriverInput) => Promise<void>;
  onCancel: () => void;
}

const toDateInput = (d: string) => new Date(d).toISOString().slice(0, 10);

export default function DriverForm({ initial, onSubmit, onCancel }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DriverInput>({
    resolver: zodResolver(driverSchema) as Resolver<DriverInput>,
    defaultValues: initial
      ? {
          name: initial.name,
          licenseNumber: initial.licenseNumber,
          licenseCategory: initial.licenseCategory,
          licenseExpiry: toDateInput(initial.licenseExpiry),
          contactNumber: initial.contactNumber,
          safetyScore: initial.safetyScore,
        }
      : { safetyScore: 100 },
  });

  return (
    <form className="entity-form" onSubmit={handleSubmit(onSubmit)}>
      <div className="form-grid">
        <div>
          <Label>Name</Label>
          <Input {...register('name')} />
          {errors.name && <p className="entity-form__error">{errors.name.message}</p>}
        </div>
        <div>
          <Label>License Number</Label>
          <Input {...register('licenseNumber')} />
          {errors.licenseNumber && <p className="entity-form__error">{errors.licenseNumber.message}</p>}
        </div>
        <div>
          <Label>License Category</Label>
          <Input {...register('licenseCategory')} placeholder="HMV / LMV" />
          {errors.licenseCategory && <p className="entity-form__error">{errors.licenseCategory.message}</p>}
        </div>
        <div>
          <Label>License Expiry</Label>
          <Input type="date" {...register('licenseExpiry')} />
          {errors.licenseExpiry && <p className="entity-form__error">{errors.licenseExpiry.message}</p>}
        </div>
        <div>
          <Label>Contact Number</Label>
          <Input {...register('contactNumber')} />
          {errors.contactNumber && <p className="entity-form__error">{errors.contactNumber.message}</p>}
        </div>
        <div>
          <Label>Safety Score</Label>
          <Input type="number" step="any" {...register('safetyScore')} />
          {errors.safetyScore && <p className="entity-form__error">{errors.safetyScore.message}</p>}
        </div>
      </div>
      <div className="form-modal__footer">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {initial ? 'Save changes' : 'Create driver'}
        </Button>
      </div>
    </form>
  );
}
