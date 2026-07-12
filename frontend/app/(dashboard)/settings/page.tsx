'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, apiError } from '@/lib/api';
import type { CompanySettingsPayload, PermissionAction, PermissionFeature, Role } from '@/lib/types';
import SettingsForm from '@/components/settings/SettingsForm';
import RBACTable from '@/components/settings/RBACTable';
import SectionCard from '@/components/shared/SectionCard';

interface UserRow {
  id: string;
  name: string;
  email: string;
  platformRole: string;
  role?: { name: string } | null;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<CompanySettingsPayload | null>(null);
  const [roles, setRoles] = useState<Role[]>([]);
  const [features, setFeatures] = useState<PermissionFeature[]>([]);
  const [actions, setActions] = useState<PermissionAction[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [settingsRes, rolesRes, usersRes] = await Promise.all([
        api.get<CompanySettingsPayload>('/settings'),
        api.get<{ features: PermissionFeature[]; actions: PermissionAction[]; roles: Role[] }>('/roles'),
        api.get<UserRow[]>('/users'),
      ]);
      setSettings(settingsRes.data);
      setFeatures(rolesRes.data.features);
      setActions(rolesRes.data.actions);
      setRoles(rolesRes.data.roles);
      setUsers(usersRes.data);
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
          <p className="text-sm text-slate-500 dark:text-slate-400">Company profile, roles, permissions, and users.</p>
        </div>
      </div>

      {error && <p className="entity-form__error">{error}</p>}
      {loading ? <p className="text-sm text-slate-500">Loading settings...</p> : <SettingsForm key={settings?.company.id || 'settings'} data={settings} onSave={saveSettings} />}
      {!loading && <RBACTable features={features} actions={actions} roles={roles.filter((role) => role.name.toLowerCase() !== 'admin')} onReload={load} />}

      {!loading && (
        <SectionCard title="Users">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="p-2 text-left text-xs font-semibold uppercase text-slate-500">Name</th>
                  <th className="p-2 text-left text-xs font-semibold uppercase text-slate-500">Email</th>
                  <th className="p-2 text-left text-xs font-semibold uppercase text-slate-500">Platform</th>
                  <th className="p-2 text-left text-xs font-semibold uppercase text-slate-500">Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="p-2 text-slate-700 dark:text-slate-200">{user.name}</td>
                    <td className="p-2 text-slate-500">{user.email}</td>
                    <td className="p-2 text-slate-500">{user.platformRole}</td>
                    <td className="p-2 text-slate-500">{user.role?.name || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}
    </div>
  );
}
