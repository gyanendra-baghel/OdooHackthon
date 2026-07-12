'use client';

import { ColumnDef } from '@tanstack/react-table';
import DataTable from '@/components/shared/DataTable';
import StatusBadge from '@/components/shared/StatusBadge';
import ActionMenu from '@/components/shared/ActionMenu';
import { num } from '@/lib/utils';
import type { PaginationMeta, Vehicle } from '@/lib/types';

interface Props {
  data: Vehicle[];
  isLoading?: boolean;
  canManage: boolean;
  onEdit: (v: Vehicle) => void;
  onRetire: (v: Vehicle) => void;
  onView: (v: Vehicle) => void;
  pagination?: PaginationMeta;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}

export default function VehicleTable({ data, isLoading, canManage, onEdit, onRetire, onView, pagination, onPageChange, onPageSizeChange }: Props) {
  const columns: ColumnDef<Vehicle, any>[] = [
    { header: 'Reg Number', accessorKey: 'registrationNumber' },
    { header: 'Name', accessorKey: 'name' },
    { header: 'Type', accessorKey: 'type' },
    {
      header: 'Capacity (kg)',
      accessorKey: 'maxLoadCapacity',
      cell: ({ getValue }) => num(getValue() as number),
      meta: { numeric: true },
    },
    {
      header: 'Odometer',
      accessorKey: 'odometer',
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
        const v = row.original;
        const actions = [{ label: 'View details', onClick: () => onView(v) }];
        if (canManage) {
          actions.push({ label: 'Edit', onClick: () => onEdit(v) });
          if (v.status !== 'RETIRED')
            actions.push({ label: 'Retire', onClick: () => onRetire(v), variant: 'destructive' } as any);
        }
        return <ActionMenu actions={actions} />;
      },
    },
  ];

  return <DataTable columns={columns} data={data} isLoading={isLoading} emptyMessage="No vehicles found." pagination={pagination} onPageChange={onPageChange} onPageSizeChange={onPageSizeChange} />;
}
