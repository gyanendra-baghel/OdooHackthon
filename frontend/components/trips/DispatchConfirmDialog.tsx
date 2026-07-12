'use client';

import ConfirmDialog from '@/components/shared/ConfirmDialog';
import type { Trip } from '@/lib/types';

export default function DispatchConfirmDialog({
  trip,
  onConfirm,
  onCancel,
}: {
  trip: Trip | null;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <ConfirmDialog
      title="Dispatch this trip?"
      isOpen={!!trip}
      confirmLabel="Dispatch"
      onConfirm={onConfirm}
      onCancel={onCancel}
      description={
        trip ? (
          <span>
            Vehicle <strong>{trip.vehicle?.name}</strong> and driver <strong>{trip.driver?.name}</strong> will be
            locked to <strong>ON_TRIP</strong> until the trip completes or is cancelled.
          </span>
        ) : null
      }
    />
  );
}
