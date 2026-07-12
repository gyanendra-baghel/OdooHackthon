'use client';

import { ColumnDef } from '@tanstack/react-table';
import DataTable from '@/components/shared/DataTable';
import { inr, fmtDate } from '@/lib/utils';
import type { Expense, PaginationMeta } from '@/lib/types';

const columns: ColumnDef<Expense, any>[] = [
  { header: 'Vehicle', accessorFn: (e) => e.vehicle?.name ?? '—', id: 'vehicle' },
  { header: 'Type', accessorKey: 'type' },
  {
    header: 'Amount',
    accessorKey: 'amount',
    cell: ({ getValue }) => inr(getValue() as number),
    meta: { numeric: true },
  },
  { header: 'Description', accessorFn: (e) => e.description ?? '—', id: 'description' },
  { header: 'Date', accessorFn: (e) => fmtDate(e.date), id: 'date' },
];

interface Props {
  data: Expense[];
  isLoading?: boolean;
  pagination?: PaginationMeta;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}

export default function ExpenseTable({ data, isLoading, pagination, onPageChange, onPageSizeChange }: Props) {
  return <DataTable columns={columns} data={data} isLoading={isLoading} emptyMessage="No expenses." pagination={pagination} onPageChange={onPageChange} onPageSizeChange={onPageSizeChange} />;
}
