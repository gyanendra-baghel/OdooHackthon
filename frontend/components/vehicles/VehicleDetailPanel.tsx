'use client';

import { useState, useEffect } from 'react';
import StatusBadge from '@/components/shared/StatusBadge';
import { inr, num, fmtDate } from '@/lib/utils';
import type { Vehicle } from '@/lib/types';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { VehicleHistoryPrint } from '@/components/shared/PrintTemplates';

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
  const [printingVehicle, setPrintingVehicle] = useState<FullVehicle | null>(null);

  useEffect(() => {
    if (printingVehicle) {
      const timer = setTimeout(() => {
        window.print();
        setPrintingVehicle(null);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [printingVehicle]);

  const handlePrint = () => {
    if (vehicle) {
      setPrintingVehicle(vehicle);
    }
  };

  return (
    <>
      <Sheet open={!!vehicle} onOpenChange={(o) => !o && onClose()}>
        <SheetContent className="w-96 max-w-full overflow-y-auto p-6 sm:max-w-md">
            {vehicle && (
              <>
                <SheetHeader className="mb-5 flex flex-row items-center justify-between p-0 pr-8 space-y-0">
                  <div className="flex flex-col gap-1">
                    <SheetTitle>{vehicle.name}</SheetTitle>
                    <div className="flex">
                      <StatusBadge status={vehicle.status} />
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={handlePrint} className="no-print h-8 text-xs shrink-0 cursor-pointer">
                    Export PDF
                  </Button>
                </SheetHeader>
                <SheetDescription className="sr-only">Vehicle detail</SheetDescription>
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
                    <label className="text-xs text-slate-400 dark:text-slate-500 font-medium uppercase tracking-wide">Recent Trips</label>
                    {vehicle.trips && vehicle.trips.length > 0 ? (
                      <ul className="mt-1 flex flex-col gap-1">
                        {vehicle.trips.map((t) => (
                          <li key={t.id} className="text-sm text-slate-700 dark:text-slate-300 flex justify-between">
                            <span>
                              {t.source} → {t.destination}
                            </span>
                            <span className="text-slate-400 dark:text-slate-500">{fmtDate(t.createdAt)}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">No trips.</p>
                    )}
                  </div>
                </div>
                <div className="mt-6">
                  <Button variant="outline" className="w-full" onClick={onClose}>
                    Close
                  </Button>
                </div>
              </>
            )}
        </SheetContent>
      </Sheet>
      {printingVehicle && <VehicleHistoryPrint vehicle={printingVehicle} />}
    </>
  );
}
