'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, apiError } from '@/lib/api';
import { can } from '@/lib/permissions';
import { useCurrentUser } from '@/lib/use-current-user';
import type { PaginatedResponse, PaginationMeta, PermissionAction, PermissionFeature, Role, UserAccount } from '@/lib/types';
import type { UserFormInput } from '@/lib/validations/user';
import FilterBar from '@/components/shared/FilterBar';
import FormModal from '@/components/shared/FormModal';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import CsvExportButton from '@/components/shared/CsvExportButton';
import UserForm from '@/components/users/UserForm';
import UserTable from '@/components/users/UserTable';
import { Button } from '@/components/ui/button';

export default function UsersPage() {
  const { user: currentUser } = useCurrentUser();
  const canCreate = can(currentUser, 'USERS', 'CREATE');
  const canUpdate = can(currentUser, 'USERS', 'UPDATE');
  const canDelete = can(currentUser, 'USERS', 'DELETE');

  const [users, setUsers] = useState<UserAccount[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roleId, setRoleId] = useState('');
  const [platformRole, setPlatformRole] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<UserAccount | undefined>();
  const [deleting, setDeleting] = useState<UserAccount | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [usersRes, rolesRes] = await Promise.all([
        api.get<PaginatedResponse<UserAccount>>('/users', { params: { page, pageSize, roleId: roleId || undefined, platformRole: platformRole || undefined, search: search || undefined } }),
        api.get<{ features: PermissionFeature[]; actions: PermissionAction[]; roles: Role[] }>('/roles'),
      ]);
      setUsers(usersRes.data.data);
      setPagination(usersRes.data.pagination);
      setRoles(rolesRes.data.roles);
    } catch (e) {
      setError(apiError(e));
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, platformRole, roleId, search]);

  useEffect(() => {
    queueMicrotask(() => { void load(); });
  }, [load]);

  const submit = async (data: UserFormInput) => {
    try {
      if (editing) {
        await api.put(`/users/${editing.id}`, {
          name: data.name,
          roleId: data.roleId,
          platformRole: data.platformRole,
        });
      } else {
        await api.post('/users', data);
      }
      setModalOpen(false);
      setEditing(undefined);
      await load();
    } catch (e) {
      setError(apiError(e));
    }
  };

  const deleteUser = async () => {
    if (!deleting) return;
    try {
      await api.delete(`/users/${deleting.id}`);
      setDeleting(null);
      if (users.length <= 1 && page > 1) setPage(page - 1);
      else await load();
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
          searchPlaceholder="Search users..."
          values={{ roleId, platformRole }}
          onChange={(key, value) => {
            if (key === 'roleId') setRoleId(value);
            if (key === 'platformRole') setPlatformRole(value);
            setPage(1);
          }}
          filters={[
            { key: 'roleId', label: 'Role', options: roles.map((role) => ({ label: role.name, value: role.id })) },
            {
              key: 'platformRole',
              label: 'Platform',
              options: [
                { label: 'Admin', value: 'ADMIN' },
                { label: 'User', value: 'USER' },
              ],
            },
          ]}
        />
        <div className="flex flex-wrap gap-2">
          <CsvExportButton endpoint="/users/export/csv" filename="transitops-users.csv" params={{ roleId: roleId || undefined, platformRole: platformRole || undefined, search: search || undefined }} />
          {canCreate && (
            <Button onClick={() => { setEditing(undefined); setModalOpen(true); }}>
              + Add User
            </Button>
          )}
        </div>
      </div>

      <UserTable
        data={users}
        isLoading={loading}
        canUpdate={canUpdate}
        canDelete={canDelete}
        pagination={pagination}
        onPageChange={setPage}
        onPageSizeChange={(next) => { setPageSize(next); setPage(1); }}
        onEdit={(user) => { setEditing(user); setModalOpen(true); }}
        onDelete={setDeleting}
      />

      <FormModal
        title={editing ? 'Edit User' : 'Add User'}
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(undefined); }}
      >
        <UserForm roles={roles} initial={editing} onSubmit={submit} onCancel={() => { setModalOpen(false); setEditing(undefined); }} />
      </FormModal>

      <ConfirmDialog
        title="Delete user?"
        description={deleting ? `${deleting.name} (${deleting.email}) will lose access to this company workspace.` : ''}
        isOpen={!!deleting}
        variant="destructive"
        confirmLabel="Delete"
        onConfirm={deleteUser}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
