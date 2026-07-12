'use client';

import { type ChangeEvent, useState } from 'react';
import { type Resolver, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { vehicleSchema, type VehicleInput } from '@/lib/validations/vehicle';
import type { Vehicle } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Props {
  initial?: Vehicle;
  onSubmit: (data: VehicleInput, documents: File[]) => Promise<void>;
  onCancel: () => void;
}

const allowedDocumentTypes = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);
const maxDocumentSize = 10 * 1024 * 1024;
const maxDocuments = 5;

export default function VehicleForm({ initial, onSubmit, onCancel }: Props) {
  const [documents, setDocuments] = useState<File[]>([]);
  const [documentError, setDocumentError] = useState('');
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

  const handleDocumentsChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? []);

    if (selected.length > maxDocuments) {
      setDocuments([]);
      setDocumentError(`Upload up to ${maxDocuments} documents.`);
      return;
    }

    const invalidType = selected.find((file) => !allowedDocumentTypes.has(file.type));
    if (invalidType) {
      setDocuments([]);
      setDocumentError('Documents must be PDF, JPG, PNG, or WebP files.');
      return;
    }

    const oversized = selected.find((file) => file.size > maxDocumentSize);
    if (oversized) {
      setDocuments([]);
      setDocumentError('Each document must be 10MB or smaller.');
      return;
    }

    setDocuments(selected);
    setDocumentError('');
  };

  const submit = handleSubmit((data) => {
    if (documentError) return;
    return onSubmit(data, documents);
  });

  return (
    <form className="entity-form" onSubmit={submit}>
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
        {!initial && (
          <div className="md:col-span-2">
            <Label>Vehicle Documents</Label>
            <Input
              type="file"
              multiple
              accept="application/pdf,image/jpeg,image/png,image/webp"
              onChange={handleDocumentsChange}
            />
            {documentError && <p className="entity-form__error">{documentError}</p>}
            {documents.length > 0 && (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {documents.length} document{documents.length === 1 ? '' : 's'} selected
              </p>
            )}
          </div>
        )}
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
