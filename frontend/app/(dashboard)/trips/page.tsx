'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, apiError } from '@/lib/api';
import { can } from '@/lib/permissions';
import { useCurrentUser } from '@/lib/use-current-user';
import type { PaginatedResponse, PaginationMeta, Trip } from '@/lib/types';
import type { TripInput } from '@/lib/validations/trip';
import FilterBar from '@/components/shared/FilterBar';
import FormModal from '@/components/shared/FormModal';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import CsvExportButton from '@/components/shared/CsvExportButton';
import TripTable from '@/components/trips/TripTable';
import TripForm from '@/components/trips/TripForm';
import DispatchConfirmDialog from '@/components/trips/DispatchConfirmDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TripManifestPrint } from '@/components/shared/PrintTemplates';

export default function TripsPage() {
  const { user } = useCurrentUser();
  const canCreate = can(user, 'TRIPS', 'CREATE');
  const canUpdate = can(user, 'TRIPS', 'UPDATE');
  const canManage = canUpdate;

  const [trips, setTrips] = useState<Trip[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [dispatching, setDispatching] = useState<Trip | null>(null);
  const [cancelling, setCancelling] = useState<Trip | null>(null);
  const [completing, setCompleting] = useState<Trip | null>(null);
  const [completeForm, setCompleteForm] = useState({ finalOdometer: '', fuelConsumed: '', revenue: '' });
  const [printingTrip, setPrintingTrip] = useState<Trip | null>(null);

  useEffect(() => {
    if (printingTrip) {
      const timer = setTimeout(() => {
        window.print();
        setPrintingTrip(null);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [printingTrip]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get<PaginatedResponse<Trip>>('/trips', { params: { page, pageSize, status: status || undefined } });
      setTrips(r.data.data);
      setPagination(r.data.pagination);
    } catch (e) {
      setError(apiError(e));
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, status]);

  useEffect(() => {
    queueMicrotask(() => { void load(); });
  }, [load]);

  const act = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
      await load();
    } catch (e) {
      setError(apiError(e));
    }
  };

  const create = async (data: TripInput) => {
    try {
      await api.post('/trips', data);
      setCreateOpen(false);
      await load();
    } catch (e) {
      setError(apiError(e));
    }
  };

  const doComplete = async () => {
    if (!completing) return;
    const body: Record<string, number> = {};
    if (completeForm.finalOdometer) body.finalOdometer = Number(completeForm.finalOdometer);
    if (completeForm.fuelConsumed) body.fuelConsumed = Number(completeForm.fuelConsumed);
    if (completeForm.revenue) body.revenue = Number(completeForm.revenue);
    await act(() => api.put(`/trips/${completing.id}/complete`, body));
    setCompleting(null);
    setCompleteForm({ finalOdometer: '', fuelConsumed: '', revenue: '' });
  };

  return (
    <div>
      {error && <p className="entity-form__error mb-4">{error}</p>}

      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <FilterBar
          values={{ status }}
          onChange={(_k, v) => { setStatus(v); setPage(1); }}
          filters={[
            {
              key: 'status',
              label: 'Status',
              options: ['DRAFT', 'DISPATCHED', 'COMPLETED', 'CANCELLED'].map((s) => ({ label: s, value: s })),
            },
          ]}
        />
        <div className="flex flex-wrap gap-2">
          <CsvExportButton endpoint="/trips/export/csv" filename="transitops-trips.csv" params={{ status: status || undefined }} />
          {canCreate && <Button onClick={() => setCreateOpen(true)}>+ New Trip</Button>}
        </div>
      </div>

      <TripTable
        data={trips}
        isLoading={loading}
        canManage={canManage}
        pagination={pagination}
        onPageChange={setPage}
        onPageSizeChange={(next) => { setPageSize(next); setPage(1); }}
        onDispatch={setDispatching}
        onComplete={setCompleting}
        onCancel={setCancelling}
        onPrint={setPrintingTrip}
      />

      <FormModal title="New Trip" isOpen={createOpen} onClose={() => setCreateOpen(false)}>
        <TripForm onSubmit={create} onCancel={() => setCreateOpen(false)} />
      </FormModal>

      <DispatchConfirmDialog
        trip={dispatching}
        onCancel={() => setDispatching(null)}
        onConfirm={async () => {
          if (dispatching) await act(() => api.put(`/trips/${dispatching.id}/dispatch`));
          setDispatching(null);
        }}
      />

      <ConfirmDialog
        title="Cancel this trip?"
        description={cancelling ? `${cancelling.source} → ${cancelling.destination} will be cancelled.` : ''}
        isOpen={!!cancelling}
        variant="destructive"
        confirmLabel="Cancel trip"
        onConfirm={async () => {
          if (cancelling) await act(() => api.put(`/trips/${cancelling.id}/cancel`));
          setCancelling(null);
        }}
        onCancel={() => setCancelling(null)}
      />

      <FormModal title="Complete Trip" isOpen={!!completing} onClose={() => setCompleting(null)}>
        <form className="entity-form" onSubmit={(e) => { e.preventDefault(); void doComplete(); }}>
          <div className="form-grid">
            <div>
              <Label>Final Odometer</Label>
              <Input type="number" value={completeForm.finalOdometer} onChange={(e) => setCompleteForm((f) => ({ ...f, finalOdometer: e.target.value }))} />
            </div>
            <div>
              <Label>Fuel Consumed (L)</Label>
              <Input type="number" value={completeForm.fuelConsumed} onChange={(e) => setCompleteForm((f) => ({ ...f, fuelConsumed: e.target.value }))} />
            </div>
            <div>
              <Label>Revenue</Label>
              <Input type="number" value={completeForm.revenue} onChange={(e) => setCompleteForm((f) => ({ ...f, revenue: e.target.value }))} />
            </div>
          </div>
          <div className="form-modal__footer">
            <Button type="button" variant="outline" onClick={() => setCompleting(null)}>Cancel</Button>
            <Button type="submit">Complete</Button>
          </div>
        </form>
      </FormModal>

      {printingTrip && <TripManifestPrint trip={printingTrip} />}
    </div>
  );
}
