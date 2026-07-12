'use client';

import { ColumnDef } from '@tanstack/react-table';
import DataTable from '@/components/shared/DataTable';
import StatusBadge from '@/components/shared/StatusBadge';
import { fmtDate } from '@/lib/utils';
import type { Trip } from '@/lib/types';

const columns: ColumnDef<Trip, any>[] = [
  {
    header: 'Route',
    accessorFn: (t) => `${t.source} → ${t.destination}`,
    id: 'route',
  },
  { header: 'Driver', accessorFn: (t) => t.driver?.name ?? '—', id: 'driver' },
  { header: 'Vehicle', accessorFn: (t) => t.vehicle?.name ?? '—', id: 'vehicle' },
  {
    header: 'Status',
    accessorKey: 'status',
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
  { header: 'Date', accessorFn: (t) => fmtDate(t.createdAt), id: 'date' },
];

export default function RecentTripsTable({ trips }: { trips: Trip[] }) {
  return <DataTable columns={columns} data={trips} emptyMessage="No trips yet." />;
}
