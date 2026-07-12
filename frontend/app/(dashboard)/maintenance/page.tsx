'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, apiError } from '@/lib/api';
import { useSession } from '@/lib/auth-client';
import type { MaintenanceLog, Role } from '@/lib/types';
import type { MaintenanceInput } from '@/lib/validations/maintenance';
import PageHeader from '@/components/shared/PageHeader';
import FilterBar from '@/components/shared/FilterBar';
import FormModal from '@/components/shared/FormModal';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import MaintenanceTable from '@/components/maintenance/MaintenanceTable';
import MaintenanceForm from '@/components/maintenance/MaintenanceForm';

export default function MaintenancePage() {
  const { data: session } = useSession();
  const role = (session?.user as { role?: Role } | undefined)?.role;
  const canManage = role === 'FLEET_MANAGER' || role === 'DISPATCHER' || role === 'SAFETY_OFFICER';

  const [logs, setLogs] = useState<MaintenanceLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [closing, setClosing] = useState<MaintenanceLog | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    api
      .get<MaintenanceLog[]>('/maintenance')
      .then((r) => setLogs(r.data))
      .catch((e) => setError(apiError(e)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => load(), [load]);

  const filtered = useMemo(() => logs.filter((m) => !status || m.status === status), [logs, status]);

  const create = async (data: MaintenanceInput) => {
    try {
      await api.post('/maintenance', data);
      setCreateOpen(false);
      load();
    } catch (e) {
      setError(apiError(e));
    }
  };

  const closeLog = async () => {
    if (!closing) return;
    try {
      await api.put(`/maintenance/${closing.id}/close`);
      setClosing(null);
      load();
    } catch (e) {
      setError(apiError(e));
    }
  };

  return (
    <div>
      <PageHeader
        title="Maintenance"
        subtitle={`${logs.filter((m) => m.status === 'ACTIVE').length} active`}
        action={canManage ? { label: '+ New Log', onClick: () => setCreateOpen(true) } : undefined}
      />
      {error && <p className="entity-form__error mb-4">{error}</p>}

      <FilterBar
        values={{ status }}
        onChange={(_k, v) => setStatus(v)}
        filters={[
          {
            key: 'status',
            label: 'Status',
            options: ['ACTIVE', 'CLOSED'].map((s) => ({ label: s, value: s })),
          },
        ]}
      />

      <MaintenanceTable data={filtered} isLoading={loading} canManage={canManage} onClose={setClosing} />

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
