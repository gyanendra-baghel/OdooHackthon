'use client';

import { ColumnDef } from '@tanstack/react-table';
import ActionMenu from '@/components/shared/ActionMenu';
import type { Action } from '@/components/shared/ActionMenu';
import DataTable from '@/components/shared/DataTable';
import { Badge } from '@/components/ui/badge';
import type { PaginationMeta, UserAccount } from '@/lib/types';

interface Props {
  data: UserAccount[];
  isLoading?: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  onEdit: (user: UserAccount) => void;
  onDelete: (user: UserAccount) => void;
  pagination?: PaginationMeta;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}

export default function UserTable({ data, isLoading, canUpdate, canDelete, onEdit, onDelete, pagination, onPageChange, onPageSizeChange }: Props) {
  const columns: ColumnDef<UserAccount>[] = [
    { header: 'Name', accessorKey: 'name' },
    { header: 'Email', accessorKey: 'email' },
    {
      header: 'Platform',
      accessorKey: 'platformRole',
      cell: ({ row }) => (
        <Badge variant={row.original.platformRole === 'ADMIN' ? 'default' : 'secondary'}>
          {row.original.platformRole}
        </Badge>
      ),
    },
    {
      header: 'Role',
      accessorKey: 'role',
      cell: ({ row }) => row.original.role?.name || '-',
    },
    {
      header: '',
      id: 'actions',
      cell: ({ row }) => {
        const user = row.original;
        const actions: Action[] = [];
        if (canUpdate) actions.push({ label: 'Edit', onClick: () => onEdit(user) });
        if (canDelete) actions.push({ label: 'Delete', onClick: () => onDelete(user), variant: 'destructive' as const });
        return <ActionMenu actions={actions} />;
      },
    },
  ];

  return <DataTable columns={columns} data={data} isLoading={isLoading} emptyMessage="No users found." pagination={pagination} onPageChange={onPageChange} onPageSizeChange={onPageSizeChange} />;
}
