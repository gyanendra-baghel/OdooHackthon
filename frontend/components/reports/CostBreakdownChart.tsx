'use client';

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { inr } from '@/lib/utils';

export default function CostBreakdownChart({
  data,
}: {
  data: { name: string; fuel: number; maintenance: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ left: 10, right: 10 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
        <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
        <Tooltip formatter={(v: any) => inr(v)} />
        <Legend />
        <Bar dataKey="fuel" stackId="cost" fill="#2563eb" name="Fuel" />
        <Bar dataKey="maintenance" stackId="cost" fill="#d97706" name="Maintenance" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
