'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, apiError } from '@/lib/api';
import { can } from '@/lib/permissions';
import { useCurrentUser } from '@/lib/use-current-user';
import type { PaginatedResponse, PaginationMeta, Vehicle } from '@/lib/types';
import type { VehicleInput } from '@/lib/validations/vehicle';
import FilterBar from '@/components/shared/FilterBar';
import FormModal from '@/components/shared/FormModal';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import CsvExportButton from '@/components/shared/CsvExportButton';
import VehicleTable from '@/components/vehicles/VehicleTable';
import VehicleForm from '@/components/vehicles/VehicleForm';
import VehicleDetailPanel from '@/components/vehicles/VehicleDetailPanel';
import { Button } from '@/components/ui/button';

export default function VehiclesPage() {
  const { user } = useCurrentUser();
  const canCreate = can(user, 'VEHICLES', 'CREATE');
  const canUpdate = can(user, 'VEHICLES', 'UPDATE');
  const canDelete = can(user, 'VEHICLES', 'DELETE');
  const canManage = canUpdate || canDelete;

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Vehicle | undefined>();
  const [retiring, setRetiring] = useState<Vehicle | null>(null);
  const [detail, setDetail] = useState<Vehicle | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get<PaginatedResponse<Vehicle>>('/vehicles', { params: { page, pageSize, status: status || undefined, search: search || undefined } });
      setVehicles(r.data.data);
      setPagination(r.data.pagination);
    } catch (e) {
      setError(apiError(e));
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, status]);

  useEffect(() => {
    queueMicrotask(() => { void load(); });
  }, [load]);

  const submit = async (data: VehicleInput, documents: File[]) => {
    try {
      if (editing) await api.put(`/vehicles/${editing.id}`, data);
      else if (documents.length > 0) {
        const formData = new FormData();
        Object.entries(data).forEach(([key, value]) => {
          if (value != null) formData.append(key, String(value));
        });
        documents.forEach((document) => formData.append('documents', document));
        await api.post('/vehicles', formData);
      } else await api.post('/vehicles', data);
      setModalOpen(false);
      setEditing(undefined);
      await load();
    } catch (e) {
      setError(apiError(e));
    }
  };

  const retire = async () => {
    if (!retiring) return;
    try {
      await api.delete(`/vehicles/${retiring.id}`);
      setRetiring(null);
      if (vehicles.length <= 1 && page > 1) setPage(page - 1);
      else await load();
    } catch (e) {
      setError(apiError(e));
    }
  };

  const view = async (v: Vehicle) => {
    setDetail(v);
    try {
      const r = await api.get(`/vehicles/${v.id}`);
      setDetail(r.data);
    } catch {
      /* keep basic */
    }
  };

  return (
    <div>
      {error && <p className="entity-form__error mb-4">{error}</p>}

      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <FilterBar
          search={search}
          onSearch={(value) => { setSearch(value); setPage(1); }}
          searchPlaceholder="Search vehicles..."
          values={{ status }}
          onChange={(_k, v) => { setStatus(v); setPage(1); }}
          filters={[
            {
              key: 'status',
              label: 'Status',
              options: ['AVAILABLE', 'ON_TRIP', 'IN_SHOP', 'RETIRED'].map((s) => ({ label: s, value: s })),
            },
          ]}
        />
        <div className="flex flex-wrap gap-2">
          <CsvExportButton endpoint="/vehicles/export/csv" filename="transitops-vehicles.csv" params={{ status: status || undefined, search: search || undefined }} />
          {canCreate && (
            <Button onClick={() => { setEditing(undefined); setModalOpen(true); }}>
              + New Vehicle
            </Button>
          )}
        </div>
      </div>

      <VehicleTable
        data={vehicles}
        isLoading={loading}
        canManage={canManage}
        pagination={pagination}
        onPageChange={setPage}
        onPageSizeChange={(next) => { setPageSize(next); setPage(1); }}
        onEdit={(v) => { setEditing(v); setModalOpen(true); }}
        onRetire={setRetiring}
        onView={view}
      />

      <FormModal
        title={editing ? 'Edit Vehicle' : 'New Vehicle'}
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(undefined); }}
      >
        <VehicleForm initial={editing} onSubmit={submit} onCancel={() => { setModalOpen(false); setEditing(undefined); }} />
      </FormModal>

      <ConfirmDialog
        title="Retire vehicle?"
        description={retiring ? `${retiring.name} (${retiring.registrationNumber}) will be marked RETIRED and removed from dispatch.` : ''}
        isOpen={!!retiring}
        variant="destructive"
        confirmLabel="Retire"
        onConfirm={retire}
        onCancel={() => setRetiring(null)}
      />

      <VehicleDetailPanel vehicle={detail} onClose={() => setDetail(null)} />
    </div>
  );
}
