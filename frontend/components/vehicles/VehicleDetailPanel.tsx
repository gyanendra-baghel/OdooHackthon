'use client';

import { useState, useEffect } from 'react';
import { ExternalLink, FileText } from 'lucide-react';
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

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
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
                    <label className="text-xs text-slate-400 dark:text-slate-500 font-medium uppercase tracking-wide">Documents</label>
                    {vehicle.documents && vehicle.documents.length > 0 ? (
                      <ul className="mt-2 flex flex-col gap-2">
                        {vehicle.documents.map((document) => (
                          <li key={document.id}>
                            <a
                              href={document.cloudinarySecureUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center justify-between gap-3 rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
                            >
                              <span className="flex min-w-0 items-center gap-2">
                                <FileText className="size-4 shrink-0 text-slate-400" />
                                <span className="min-w-0">
                                  <span className="block truncate font-medium">{document.originalName}</span>
                                  <span className="block text-xs text-slate-400 dark:text-slate-500">
                                    {document.mimeType} · {formatBytes(document.bytes)}
                                  </span>
                                </span>
                              </span>
                              <ExternalLink className="size-4 shrink-0 text-slate-400" />
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">No documents.</p>
                    )}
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
