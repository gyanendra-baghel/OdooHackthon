'use client';

import { ColumnDef } from '@tanstack/react-table';
import DataTable from '@/components/shared/DataTable';
import { inr, fmtDate } from '@/lib/utils';
import type { Expense } from '@/lib/types';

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

export default function ExpenseTable({ data, isLoading }: { data: Expense[]; isLoading?: boolean }) {
  return <DataTable columns={columns} data={data} isLoading={isLoading} emptyMessage="No expenses." />;
}
