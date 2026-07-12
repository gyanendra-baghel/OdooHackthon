'use client';

import { ColumnDef } from '@tanstack/react-table';
import DataTable from '@/components/shared/DataTable';
import { inr, num, fmtDate } from '@/lib/utils';
import type { FuelLog, PaginationMeta } from '@/lib/types';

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

interface Props {
  data: FuelLog[];
  isLoading?: boolean;
  pagination?: PaginationMeta;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}

export default function FuelLogTable({ data, isLoading, pagination, onPageChange, onPageSizeChange }: Props) {
  return <DataTable columns={columns} data={data} isLoading={isLoading} emptyMessage="No fuel logs." pagination={pagination} onPageChange={onPageChange} onPageSizeChange={onPageSizeChange} />;
}
