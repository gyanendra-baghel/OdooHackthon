'use client';

import { ColumnDef } from '@tanstack/react-table';
import DataTable from '@/components/shared/DataTable';
import StatusBadge from '@/components/shared/StatusBadge';
import ActionMenu from '@/components/shared/ActionMenu';
import LicenseExpiryBadge from './LicenseExpiryBadge';
import { num } from '@/lib/utils';
import type { Driver } from '@/lib/types';

interface Props {
  data: Driver[];
  isLoading?: boolean;
  canManage: boolean;
  onEdit: (d: Driver) => void;
  onSetStatus: (d: Driver, status: string) => void;
}

export default function DriverTable({ data, isLoading, canManage, onEdit, onSetStatus }: Props) {
  const columns: ColumnDef<Driver, any>[] = [
    { header: 'Name', accessorKey: 'name' },
    { header: 'License No.', accessorKey: 'licenseNumber' },
    { header: 'Category', accessorKey: 'licenseCategory' },
    {
      header: 'Expiry',
      accessorKey: 'licenseExpiry',
      cell: ({ row }) => <LicenseExpiryBadge expiryDate={row.original.licenseExpiry} />,
    },
    {
      header: 'Safety',
      accessorKey: 'safetyScore',
      cell: ({ getValue }) => num(getValue() as number),
      meta: { numeric: true },
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      header: '',
      id: 'actions',
      cell: ({ row }) => {
        const d = row.original;
        if (!canManage) return null;
        const actions: any[] = [{ label: 'Edit', onClick: () => onEdit(d) }];
        if (d.status !== 'SUSPENDED')
          actions.push({ label: 'Suspend', onClick: () => onSetStatus(d, 'SUSPENDED'), variant: 'destructive' });
        if (d.status === 'SUSPENDED' || d.status === 'OFF_DUTY')
          actions.push({ label: 'Mark Available', onClick: () => onSetStatus(d, 'AVAILABLE') });
        if (d.status === 'AVAILABLE')
          actions.push({ label: 'Mark Off Duty', onClick: () => onSetStatus(d, 'OFF_DUTY') });
        return <ActionMenu actions={actions} />;
      },
    },
  ];

  return <DataTable columns={columns} data={data} isLoading={isLoading} emptyMessage="No drivers found." />;
}
