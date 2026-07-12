'use client';

import { ColumnDef } from '@tanstack/react-table';
import DataTable from '@/components/shared/DataTable';
import StatusBadge from '@/components/shared/StatusBadge';
import ActionMenu from '@/components/shared/ActionMenu';
import { num, fmtDate } from '@/lib/utils';
import type { PaginationMeta, Trip } from '@/lib/types';

interface Props {
  data: Trip[];
  isLoading?: boolean;
  canManage: boolean;
  onDispatch: (t: Trip) => void;
  onComplete: (t: Trip) => void;
  onCancel: (t: Trip) => void;
  onPrint?: (t: Trip) => void;
  pagination?: PaginationMeta;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}

export default function TripTable({ data, isLoading, canManage, onDispatch, onComplete, onCancel, onPrint, pagination, onPageChange, onPageSizeChange }: Props) {
  const columns: ColumnDef<Trip, any>[] = [
    { header: 'Route', accessorFn: (t) => `${t.source} → ${t.destination}`, id: 'route' },
    { header: 'Driver', accessorFn: (t) => t.driver?.name ?? '—', id: 'driver' },
    { header: 'Vehicle', accessorFn: (t) => t.vehicle?.name ?? '—', id: 'vehicle' },
    {
      header: 'Cargo (kg)',
      accessorKey: 'cargoWeight',
      cell: ({ getValue }) => num(getValue() as number),
      meta: { numeric: true },
    },
    {
      header: 'Distance (km)',
      accessorKey: 'plannedDistance',
      cell: ({ getValue }) => num(getValue() as number),
      meta: { numeric: true },
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    { header: 'Created', accessorFn: (t) => fmtDate(t.createdAt), id: 'created' },
    {
      header: '',
      id: 'actions',
      cell: ({ row }) => {
        const t = row.original;
        const actions: any[] = [];
        
        if (onPrint) {
          actions.push({ label: 'Export Manifest (PDF)', onClick: () => onPrint(t) });
        }
        
        if (canManage) {
          if (t.status === 'DRAFT') {
            actions.push({ label: 'Dispatch', onClick: () => onDispatch(t) });
            actions.push({ label: 'Cancel', onClick: () => onCancel(t), variant: 'destructive' });
          } else if (t.status === 'DISPATCHED') {
            actions.push({ label: 'Complete', onClick: () => onComplete(t) });
            actions.push({ label: 'Cancel', onClick: () => onCancel(t), variant: 'destructive' });
          }
        }
        
        return actions.length > 0 ? <ActionMenu actions={actions} /> : null;
      },
    },
  ];

  return <DataTable columns={columns} data={data} isLoading={isLoading} emptyMessage="No trips found." pagination={pagination} onPageChange={onPageChange} onPageSizeChange={onPageSizeChange} />;
}
