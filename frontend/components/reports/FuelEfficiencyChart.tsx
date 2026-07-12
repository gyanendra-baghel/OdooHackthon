'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export default function FuelEfficiencyChart({ data }: { data: { name: string; efficiency: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} layout="vertical" margin={{ left: 20, right: 20 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
        <XAxis type="number" tick={{ fontSize: 12, fill: '#64748b' }} />
        <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 12, fill: '#64748b' }} />
        <Tooltip formatter={(v: any) => [`${v} km/L`, 'Efficiency']} />
        <Bar dataKey="efficiency" fill="#2563eb" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
