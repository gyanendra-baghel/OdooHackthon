'use client';

import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = { available: '#16a34a', onTrip: '#2563eb', inShop: '#d97706' };

export default function FleetStatusDonut({
  data,
}: {
  data: { available: number; onTrip: number; inShop: number };
}) {
  const chartData = [
    { name: 'Available', value: data.available, key: 'available' as const },
    { name: 'On Trip', value: data.onTrip, key: 'onTrip' as const },
    { name: 'In Shop', value: data.inShop, key: 'inShop' as const },
  ].filter((d) => d.value > 0);

  return (
    <div className="fleet-donut" style={{ height: 240 }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} paddingAngle={2}>
            {chartData.map((d) => (
              <Cell key={d.key} fill={COLORS[d.key]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
