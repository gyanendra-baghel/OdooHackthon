'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, apiError } from '@/lib/api';
import type { CompanySettingsPayload, PermissionAction, PermissionFeature, Role } from '@/lib/types';
import SettingsForm from '@/components/settings/SettingsForm';
import RBACTable from '@/components/settings/RBACTable';
import SmtpSettingsForm from '@/components/settings/SmtpSettingsForm';
import { useCurrentUser } from '@/lib/use-current-user';

export default function SettingsPage() {
  const { user } = useCurrentUser();
  const isAdmin = user?.platformRole === 'ADMIN' || user?.platformRole === 'SUPER_ADMIN';
  const [settings, setSettings] = useState<CompanySettingsPayload | null>(null);
  const [roles, setRoles] = useState<Role[]>([]);
  const [features, setFeatures] = useState<PermissionFeature[]>([]);
  const [actions, setActions] = useState<PermissionAction[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [settingsRes, rolesRes] = await Promise.all([
        api.get<CompanySettingsPayload>('/settings'),
        api.get<{ features: PermissionFeature[]; actions: PermissionAction[]; roles: Role[] }>('/roles'),
      ]);
      setSettings(settingsRes.data);
      setFeatures(rolesRes.data.features);
      setActions(rolesRes.data.actions);
      setRoles(rolesRes.data.roles);
    } catch (e) {
      setError(apiError(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => { void load(); });
  }, [load]);

  const saveSettings = async (values: { name: string; email: string }) => {
    try {
      const { data } = await api.put<CompanySettingsPayload>('/settings', values);
      setSettings(data);
    } catch (e) {
      setError(apiError(e));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">Settings</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Company profile, roles, and permissions.</p>
        </div>
      </div>

      {error && <p className="entity-form__error">{error}</p>}
      {loading ? <p className="text-sm text-slate-500">Loading settings...</p> : <SettingsForm key={settings?.company.id || 'settings'} data={settings} onSave={saveSettings} />}
      {!loading && isAdmin && <SmtpSettingsForm />}
      {!loading && <RBACTable features={features} actions={actions} roles={roles.filter((role) => role.name.toLowerCase() !== 'admin')} onReload={load} />}
    </div>
  );
}
