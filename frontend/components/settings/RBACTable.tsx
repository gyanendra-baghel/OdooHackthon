'use client';

import { useMemo, useState } from 'react';
import { api } from '@/lib/api';
import type { PermissionAction, PermissionFeature, Role } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import SectionCard from '@/components/shared/SectionCard';

const ACTION_LABEL: Record<PermissionAction, string> = {
  VIEW: 'View',
  CREATE: 'Create',
  UPDATE: 'Edit',
  DELETE: 'Delete',
};

interface Props {
  features: PermissionFeature[];
  actions: PermissionAction[];
  roles: Role[];
  onReload: () => Promise<void>;
}

export default function RBACTable({ features, actions, roles, onReload }: Props) {
  const [draft, setDraft] = useState<Record<string, boolean>>(() => ({}));
  const [roleName, setRoleName] = useState('');
  const [saving, setSaving] = useState<string | null>(null);

  const permissionMap = useMemo(() => {
    const map: Record<string, boolean> = {};
    for (const role of roles) {
      for (const permission of role.permissions) {
        map[`${role.id}:${permission.feature}:${permission.action}`] = permission.allowed;
      }
    }
    return map;
  }, [roles]);

  const checked = (roleId: string, feature: string, action: string) => {
    const key = `${roleId}:${feature}:${action}`;
    return draft[key] ?? permissionMap[key] ?? false;
  };

  const toggle = (roleId: string, feature: string, action: string) => {
    const key = `${roleId}:${feature}:${action}`;
    setDraft((current) => ({ ...current, [key]: !checked(roleId, feature, action) }));
  };

  const saveRole = async (role: Role) => {
    setSaving(role.id);
    const permissions = features.flatMap((feature) => actions.map((action) => ({ feature, action, allowed: checked(role.id, feature, action) })));
    await api.put(`/roles/${role.id}/permissions`, { permissions });
    setDraft((current) => Object.fromEntries(Object.entries(current).filter(([key]) => !key.startsWith(`${role.id}:`))));
    await onReload();
    setSaving(null);
  };

  const addRole = async () => {
    if (!roleName.trim()) return;
    await api.post('/roles', { name: roleName.trim() });
    setRoleName('');
    await onReload();
  };

  const deleteRole = async (role: Role) => {
    await api.delete(`/roles/${role.id}`);
    await onReload();
  };

  return (
    <SectionCard title="Roles and permissions">
      <div className="mb-4 flex flex-wrap gap-2">
        <Input value={roleName} onChange={(e) => setRoleName(e.target.value)} placeholder="Custom role name" className="max-w-xs" />
        <Button type="button" onClick={addRole}>Add role</Button>
      </div>
      <div className="overflow-x-auto rounded-md border border-slate-200 dark:border-slate-800">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="sticky top-0 bg-slate-50 dark:bg-slate-900">
            <tr>
              <th className="p-3 text-left text-xs font-semibold uppercase text-slate-500">Feature</th>
              {roles.map((role) => (
                <th key={role.id} className="p-3 text-left text-xs font-semibold uppercase text-slate-500">
                  <div className="flex items-center justify-between gap-2">
                    <span>{role.name}</span>
                    {!role.isSystem && <button className="text-red-600 text-xs" onClick={() => deleteRole(role)}>Delete</button>}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {features.map((feature) => (
              <tr key={feature} className="border-t border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/60">
                <td className="p-3 font-medium text-slate-700 dark:text-slate-200">{feature}</td>
                {roles.map((role) => (
                  <td key={role.id} className="p-3 align-top">
                    <div className="grid grid-cols-2 gap-2">
                      {actions.map((action) => (
                        <label key={action} className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                          <input type="checkbox" checked={checked(role.id, feature, action)} onChange={() => toggle(role.id, feature, action)} className="accent-blue-600" />
                          {ACTION_LABEL[action]}
                        </label>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex flex-wrap gap-2 justify-end">
        {roles.map((role) => (
          <Button key={role.id} variant="outline" type="button" disabled={saving === role.id} onClick={() => saveRole(role)}>
            {saving === role.id ? 'Saving...' : `Save ${role.name}`}
          </Button>
        ))}
      </div>
    </SectionCard>
  );
}
