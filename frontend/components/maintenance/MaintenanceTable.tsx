'use client';

import { ColumnDef } from '@tanstack/react-table';
import DataTable from '@/components/shared/DataTable';
import StatusBadge from '@/components/shared/StatusBadge';
import ActionMenu from '@/components/shared/ActionMenu';
import { inr, fmtDate } from '@/lib/utils';
import type { MaintenanceLog, PaginationMeta } from '@/lib/types';

interface Props {
  data: MaintenanceLog[];
  isLoading?: boolean;
  canManage: boolean;
  onClose: (m: MaintenanceLog) => void;
  pagination?: PaginationMeta;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}

export default function MaintenanceTable({ data, isLoading, canManage, onClose, pagination, onPageChange, onPageSizeChange }: Props) {
  const columns: ColumnDef<MaintenanceLog, any>[] = [
    { header: 'Vehicle', accessorFn: (m) => m.vehicle?.name ?? '—', id: 'vehicle' },
    { header: 'Type', accessorKey: 'type' },
    { header: 'Description', accessorFn: (m) => m.description ?? '—', id: 'description' },
    {
      header: 'Cost',
      accessorKey: 'cost',
      cell: ({ getValue }) => inr(getValue() as number),
      meta: { numeric: true },
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    { header: 'Created', accessorFn: (m) => fmtDate(m.createdAt), id: 'created' },
    {
      header: '',
      id: 'actions',
      cell: ({ row }) => {
        const m = row.original;
        if (!canManage || m.status !== 'ACTIVE') return null;
        return <ActionMenu actions={[{ label: 'Close (restore vehicle)', onClick: () => onClose(m) }]} />;
      },
    },
  ];

  return <DataTable columns={columns} data={data} isLoading={isLoading} emptyMessage="No maintenance logs." pagination={pagination} onPageChange={onPageChange} onPageSizeChange={onPageSizeChange} />;
}
