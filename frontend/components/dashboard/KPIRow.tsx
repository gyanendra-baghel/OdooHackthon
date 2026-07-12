'use client';

import KPICard from '@/components/shared/KPICard';
import SkeletonKPI from '@/components/shared/SkeletonKPI';
import type { DashboardData } from '@/lib/types';

export default function KPIRow({ data, loading }: { data?: DashboardData; loading?: boolean }) {
  if (loading || !data) {
    return (
      <div className="kpi-row">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonKPI key={i} />
        ))}
      </div>
    );
  }

  const k = data.kpis;
  return (
    <div className="kpi-row">
      <KPICard label="Active Trips" value={k.activeTrips} sparklineData={[2, 3, 1, 4, 3, k.activeTrips]} />
      <KPICard
        label="Fleet Utilization"
        value={`${k.fleetUtilization}%`}
        sparklineColor="#16a34a"
        sparklineData={[40, 55, 48, 62, 50, k.fleetUtilization]}
      />
      <KPICard
        label="Vehicles in Maintenance"
        value={k.vehiclesInMaintenance}
        sparklineColor="#d97706"
        sparklineData={[1, 0, 2, 1, 1, k.vehiclesInMaintenance]}
      />
      <KPICard
        label="Drivers On Duty"
        value={k.driversOnDuty}
        sparklineColor="#16a34a"
        sparklineData={[3, 4, 4, 5, 4, k.driversOnDuty]}
      />
    </div>
  );
}
