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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { fmtDate, expiryTier } from '@/lib/utils';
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

  // License reminder dialog
  const [reminderDriver, setReminderDriver] = useState<Driver | null>(null);
  const [reminderEmail, setReminderEmail] = useState('');
  const [reminderSending, setReminderSending] = useState(false);
  const [reminderError, setReminderError] = useState('');
  const [reminderSent, setReminderSent] = useState('');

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

  const openReminder = (d: Driver) => {
    setReminderDriver(d);
    setReminderEmail('');
    setReminderError('');
    setReminderSent('');
  };

  const sendReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reminderDriver) return;
    setReminderSending(true);
    setReminderError('');
    try {
      await api.post(`/drivers/${reminderDriver.id}/license-reminder`, { email: reminderEmail.trim() });
      setReminderSent(`Reminder sent to ${reminderEmail.trim()}.`);
      setReminderDriver(null);
    } catch (err) {
      setReminderError(apiError(err));
    } finally {
      setReminderSending(false);
    }
  };

  return (
    <div>
      {error && <p className="entity-form__error mb-4">{error}</p>}
      {reminderSent && <p className="mb-4 text-sm text-green-600">{reminderSent}</p>}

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
        onSendReminder={openReminder}
      />

      <FormModal
        title={editing ? 'Edit Driver' : 'New Driver'}
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(undefined); }}
      >
        <DriverForm initial={editing} onSubmit={submit} onCancel={() => { setModalOpen(false); setEditing(undefined); }} />
      </FormModal>

      <FormModal
        title="Send License Reminder"
        isOpen={!!reminderDriver}
        onClose={() => setReminderDriver(null)}
      >
        {reminderDriver && (
          <form onSubmit={sendReminder} className="entity-form">
            <div className="rounded-md border border-border bg-muted/40 p-3 text-sm">
              <p className="font-medium text-foreground">{reminderDriver.name}</p>
              <p className="text-muted-foreground">
                License {reminderDriver.licenseNumber} —{' '}
                <span className={`expiry-badge expiry-badge--${expiryTier(reminderDriver.licenseExpiry)}`}>
                  expires {fmtDate(reminderDriver.licenseExpiry)}
                </span>
              </p>
            </div>
            <div>
              <Label htmlFor="reminderEmail">Recipient email</Label>
              <Input
                id="reminderEmail"
                type="email"
                value={reminderEmail}
                onChange={(e) => setReminderEmail(e.target.value)}
                placeholder="driver@example.com"
                required
                autoFocus
              />
            </div>
            {reminderError && <p className="entity-form__error">{reminderError}</p>}
            <div className="form-modal__footer">
              <Button type="button" variant="outline" onClick={() => setReminderDriver(null)}>Cancel</Button>
              <Button type="submit" disabled={reminderSending}>
                {reminderSending ? 'Sending…' : 'Send email'}
              </Button>
            </div>
          </form>
        )}
      </FormModal>

      {printingDriver && <DriverProfilePrint driver={printingDriver} />}
    </div>
  );
}
