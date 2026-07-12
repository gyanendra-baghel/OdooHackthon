'use client';

import { useEffect, useState } from 'react';
import { api, apiError } from '@/lib/api';
import { fmtDate } from '@/lib/utils';
import type { DashboardData } from '@/lib/types';
import KPIRow from '@/components/dashboard/KPIRow';
import FleetStatusDonut from '@/components/dashboard/FleetStatusDonut';
import RecentTripsTable from '@/components/dashboard/RecentTripsTable';
import SectionCard from '@/components/shared/SectionCard';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<DashboardData>('/reports/dashboard')
      .then((r) => setData(r.data))
      .catch((e) => setError(apiError(e)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-header__title">Operations Overview</h1>
        {data && <span className="text-xs text-slate-400">Last updated {fmtDate(data.updatedAt)}</span>}
      </div>

      {error && <p className="entity-form__error mb-4">{error}</p>}

      <KPIRow data={data} loading={loading} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard title="Fleet Status" className="lg:col-span-1">
          {data ? (
            <FleetStatusDonut data={data.fleetStatus} />
          ) : (
            <div className="h-60 animate-pulse bg-slate-100 rounded" />
          )}
        </SectionCard>
        <SectionCard title="Recent Trips" className="lg:col-span-2">
          <RecentTripsTable trips={data?.recentTrips ?? []} />
        </SectionCard>
      </div>
    </div>
  );
}
