'use client';

import { ColumnDef } from '@tanstack/react-table';
import DataTable from '@/components/shared/DataTable';
import { inr } from '@/lib/utils';
import type { AnalyticsData } from '@/lib/types';

type Row = AnalyticsData['roi'][number];

const columns: ColumnDef<Row, any>[] = [
  { header: 'Vehicle', accessorKey: 'name' },
  { header: 'Revenue', accessorKey: 'revenue', cell: ({ getValue }) => inr(getValue() as number), meta: { numeric: true } },
  {
    header: 'Maintenance',
    accessorKey: 'maintenanceCost',
    cell: ({ getValue }) => inr(getValue() as number),
    meta: { numeric: true },
  },
  { header: 'Fuel', accessorKey: 'fuelCost', cell: ({ getValue }) => inr(getValue() as number), meta: { numeric: true } },
  {
    header: 'Acquisition',
    accessorKey: 'acquisitionCost',
    cell: ({ getValue }) => inr(getValue() as number),
    meta: { numeric: true },
  },
  {
    header: 'ROI %',
    accessorKey: 'roi',
    cell: ({ getValue }) => {
      const v = getValue() as number;
      return <span className={v >= 0 ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>{v.toFixed(1)}%</span>;
    },
    meta: { numeric: true },
  },
];

export default function ROITable({ data }: { data: Row[] }) {
  return <DataTable columns={columns} data={data} emptyMessage="No ROI data." />;
}
