'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, apiError } from '@/lib/api';
import { can } from '@/lib/permissions';
import { useCurrentUser } from '@/lib/use-current-user';
import type { Driver, PaginatedResponse, PaginationMeta } from '@/lib/types';
import type { DriverInput } from '@/lib/validations/driver';
import FilterBar from '@/components/shared/FilterBar';
import FormModal from '@/components/shared/FormModal';
import CsvExportButton from '@/components/shared/CsvExportButton';
import DriverTable from '@/components/drivers/DriverTable';
import DriverForm from '@/components/drivers/DriverForm';
import { Button } from '@/components/ui/button';
import { DriverProfilePrint } from '@/components/shared/PrintTemplates';

export default function DriversPage() {
  const { user } = useCurrentUser();
  const canCreate = can(user, 'DRIVERS', 'CREATE');
  const canUpdate = can(user, 'DRIVERS', 'UPDATE');
  const canManage = canUpdate;

  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Driver | undefined>();
  const [printingDriver, setPrintingDriver] = useState<Driver | null>(null);

  useEffect(() => {
    if (printingDriver) {
      const timer = setTimeout(() => {
        window.print();
        setPrintingDriver(null);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [printingDriver]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get<PaginatedResponse<Driver>>('/drivers', { params: { page, pageSize, status: status || undefined, search: search || undefined } });
      setDrivers(r.data.data);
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

  const submit = async (data: DriverInput) => {
    try {
      if (editing) await api.put(`/drivers/${editing.id}`, data);
      else await api.post('/drivers', data);
      setModalOpen(false);
      setEditing(undefined);
      await load();
    } catch (e) {
      setError(apiError(e));
    }
  };

  const setStatusFor = async (d: Driver, newStatus: string) => {
    try {
      await api.put(`/drivers/${d.id}`, { status: newStatus });
      await load();
    } catch (e) {
      setError(apiError(e));
    }
  };

  return (
    <div>
      {error && <p className="entity-form__error mb-4">{error}</p>}

      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <FilterBar
          search={search}
          onSearch={(value) => { setSearch(value); setPage(1); }}
          searchPlaceholder="Search drivers..."
          values={{ status }}
          onChange={(_k, v) => { setStatus(v); setPage(1); }}
          filters={[
            {
              key: 'status',
              label: 'Status',
              options: ['AVAILABLE', 'ON_TRIP', 'OFF_DUTY', 'SUSPENDED'].map((s) => ({ label: s, value: s })),
            },
          ]}
        />
        <div className="flex flex-wrap gap-2">
          <CsvExportButton endpoint="/drivers/export/csv" filename="transitops-drivers.csv" params={{ status: status || undefined, search: search || undefined }} />
          {canCreate && (
            <Button onClick={() => { setEditing(undefined); setModalOpen(true); }}>
              + New Driver
            </Button>
          )}
        </div>
      </div>

      <DriverTable
        data={drivers}
        isLoading={loading}
        canManage={canManage}
        pagination={pagination}
        onPageChange={setPage}
        onPageSizeChange={(next) => { setPageSize(next); setPage(1); }}
        onEdit={(d) => { setEditing(d); setModalOpen(true); }}
        onSetStatus={setStatusFor}
        onPrint={setPrintingDriver}
      />

      <FormModal
        title={editing ? 'Edit Driver' : 'New Driver'}
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(undefined); }}
      >
        <DriverForm initial={editing} onSubmit={submit} onCancel={() => { setModalOpen(false); setEditing(undefined); }} />
      </FormModal>

      {printingDriver && <DriverProfilePrint driver={printingDriver} />}
    </div>
  );
}
