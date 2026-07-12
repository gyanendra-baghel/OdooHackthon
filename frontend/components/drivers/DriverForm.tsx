'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { driverSchema, type DriverInput } from '@/lib/validations/driver';
import type { Driver } from '@/lib/types';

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
    resolver: zodResolver(driverSchema) as any,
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
          <label>Name</label>
          <input {...register('name')} />
          {errors.name && <p className="entity-form__error">{errors.name.message}</p>}
        </div>
        <div>
          <label>License Number</label>
          <input {...register('licenseNumber')} />
          {errors.licenseNumber && <p className="entity-form__error">{errors.licenseNumber.message}</p>}
        </div>
        <div>
          <label>License Category</label>
          <input {...register('licenseCategory')} placeholder="HMV / LMV" />
          {errors.licenseCategory && <p className="entity-form__error">{errors.licenseCategory.message}</p>}
        </div>
        <div>
          <label>License Expiry</label>
          <input type="date" {...register('licenseExpiry')} />
          {errors.licenseExpiry && <p className="entity-form__error">{errors.licenseExpiry.message}</p>}
        </div>
        <div>
          <label>Contact Number</label>
          <input {...register('contactNumber')} />
          {errors.contactNumber && <p className="entity-form__error">{errors.contactNumber.message}</p>}
        </div>
        <div>
          <label>Safety Score</label>
          <input type="number" step="any" {...register('safetyScore')} />
          {errors.safetyScore && <p className="entity-form__error">{errors.safetyScore.message}</p>}
        </div>
      </div>
      <div className="form-modal__footer">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          {initial ? 'Save changes' : 'Create driver'}
        </button>
      </div>
    </form>
  );
}
