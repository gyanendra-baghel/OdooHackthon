'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, apiError } from '@/lib/api';
import { can } from '@/lib/permissions';
import { useCurrentUser } from '@/lib/use-current-user';
import type { MaintenanceLog, PaginatedResponse, PaginationMeta } from '@/lib/types';
import type { MaintenanceInput } from '@/lib/validations/maintenance';
import FilterBar from '@/components/shared/FilterBar';
import FormModal from '@/components/shared/FormModal';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import CsvExportButton from '@/components/shared/CsvExportButton';
import MaintenanceTable from '@/components/maintenance/MaintenanceTable';
import MaintenanceForm from '@/components/maintenance/MaintenanceForm';
import { Button } from '@/components/ui/button';

export default function MaintenancePage() {
  const { user } = useCurrentUser();
  const canCreate = can(user, 'MAINTENANCE', 'CREATE');
  const canUpdate = can(user, 'MAINTENANCE', 'UPDATE');
  const canManage = canUpdate;

  const [logs, setLogs] = useState<MaintenanceLog[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [closing, setClosing] = useState<MaintenanceLog | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get<PaginatedResponse<MaintenanceLog>>('/maintenance', { params: { page, pageSize, status: status || undefined } });
      setLogs(r.data.data);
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

  const create = async (data: MaintenanceInput) => {
    try {
      await api.post('/maintenance', data);
      setCreateOpen(false);
      await load();
    } catch (e) {
      setError(apiError(e));
    }
  };

  const closeLog = async () => {
    if (!closing) return;
    try {
      await api.put(`/maintenance/${closing.id}/close`);
      setClosing(null);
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
          values={{ status }}
          onChange={(_k, v) => { setStatus(v); setPage(1); }}
          filters={[
            {
              key: 'status',
              label: 'Status',
              options: ['ACTIVE', 'CLOSED'].map((s) => ({ label: s, value: s })),
            },
          ]}
        />
        <div className="flex flex-wrap gap-2">
          <CsvExportButton endpoint="/maintenance/export/csv" filename="transitops-maintenance.csv" params={{ status: status || undefined }} />
          {canCreate && <Button onClick={() => setCreateOpen(true)}>+ New Log</Button>}
        </div>
      </div>

      <MaintenanceTable
        data={logs}
        isLoading={loading}
        canManage={canManage}
        pagination={pagination}
        onPageChange={setPage}
        onPageSizeChange={(next) => { setPageSize(next); setPage(1); }}
        onClose={setClosing}
      />

      <FormModal title="New Maintenance Log" isOpen={createOpen} onClose={() => setCreateOpen(false)}>
        <MaintenanceForm onSubmit={create} onCancel={() => setCreateOpen(false)} />
      </FormModal>

      <ConfirmDialog
        title="Close maintenance log?"
        description={closing ? `${closing.vehicle?.name ?? 'Vehicle'} will be restored to AVAILABLE (unless retired).` : ''}
        isOpen={!!closing}
        confirmLabel="Close log"
        onConfirm={closeLog}
        onCancel={() => setClosing(null)}
      />
    </div>
  );
}
