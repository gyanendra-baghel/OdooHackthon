'use client';

import { ColumnDef } from '@tanstack/react-table';
import DataTable from '@/components/shared/DataTable';
import { inr, num, fmtDate } from '@/lib/utils';
import type { FuelLog } from '@/lib/types';

const columns: ColumnDef<FuelLog, any>[] = [
  { header: 'Vehicle', accessorFn: (f) => f.vehicle?.name ?? '—', id: 'vehicle' },
  {
    header: 'Liters',
    accessorKey: 'liters',
    cell: ({ getValue }) => num(getValue() as number, 2),
    meta: { numeric: true },
  },
  {
    header: 'Cost',
    accessorKey: 'cost',
    cell: ({ getValue }) => inr(getValue() as number),
    meta: { numeric: true },
  },
  { header: 'Date', accessorFn: (f) => fmtDate(f.date), id: 'date' },
];

export default function FuelLogTable({ data, isLoading }: { data: FuelLog[]; isLoading?: boolean }) {
  return <DataTable columns={columns} data={data} isLoading={isLoading} emptyMessage="No fuel logs." />;
}
