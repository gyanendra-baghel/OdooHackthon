'use client';

import * as Dialog from '@radix-ui/react-dialog';
import StatusBadge from '@/components/shared/StatusBadge';
import { inr, num, fmtDate } from '@/lib/utils';
import type { Vehicle } from '@/lib/types';

interface FullVehicle extends Vehicle {
  trips?: { id: string; source: string; destination: string; status: string; createdAt: string }[];
  fuelLogs?: { id: string; liters: number; cost: number; date: string }[];
}

export default function VehicleDetailPanel({
  vehicle,
  onClose,
}: {
  vehicle: FullVehicle | null;
  onClose: () => void;
}) {
  return (
    <Dialog.Root open={!!vehicle} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="fixed right-0 top-0 h-full w-96 max-w-full bg-white border-l border-slate-200 shadow-sm z-50 overflow-y-auto p-6">
          {vehicle && (
            <>
              <div className="flex items-center justify-between mb-5">
                <Dialog.Title className="text-base font-semibold text-slate-800">{vehicle.name}</Dialog.Title>
                <StatusBadge status={vehicle.status} />
              </div>
              <Dialog.Description className="sr-only">Vehicle detail</Dialog.Description>
              <div className="detail-panel">
                <div className="detail-panel__field">
                  <label>Registration</label>
                  <span>{vehicle.registrationNumber}</span>
                </div>
                <div className="detail-panel__field">
                  <label>Type</label>
                  <span>{vehicle.type}</span>
                </div>
                <div className="detail-panel__field">
                  <label>Max Load</label>
                  <span>{num(vehicle.maxLoadCapacity)} kg</span>
                </div>
                <div className="detail-panel__field">
                  <label>Odometer</label>
                  <span>{num(vehicle.odometer)} km</span>
                </div>
                <div className="detail-panel__field">
                  <label>Acquisition Cost</label>
                  <span>{inr(vehicle.acquisitionCost)}</span>
                </div>
                <div className="detail-panel__field">
                  <label>Region</label>
                  <span>{vehicle.region ?? '—'}</span>
                </div>

                <div>
                  <label className="text-xs text-slate-400 font-medium uppercase tracking-wide">Recent Trips</label>
                  {vehicle.trips && vehicle.trips.length > 0 ? (
                    <ul className="mt-1 flex flex-col gap-1">
                      {vehicle.trips.map((t) => (
                        <li key={t.id} className="text-sm text-slate-700 flex justify-between">
                          <span>
                            {t.source} → {t.destination}
                          </span>
                          <span className="text-slate-400">{fmtDate(t.createdAt)}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-400 mt-1">No trips.</p>
                  )}
                </div>
              </div>
              <div className="mt-6">
                <button className="btn-secondary w-full justify-center" onClick={onClose}>
                  Close
                </button>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
