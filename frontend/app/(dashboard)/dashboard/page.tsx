'use client';

import { useEffect, useState } from 'react';
import { api, apiError } from '@/lib/api';
import type { DashboardData, DashboardFilterOptions } from '@/lib/types';
import KPIRow from '@/components/dashboard/KPIRow';
import FleetStatusDonut from '@/components/dashboard/FleetStatusDonut';
import RecentTripsTable from '@/components/dashboard/RecentTripsTable';
import SectionCard from '@/components/shared/SectionCard';
import FilterBar from '@/components/shared/FilterBar';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData>();
  const [options, setOptions] = useState<DashboardFilterOptions>({
    types: [],
    statuses: [],
    regions: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [region, setRegion] = useState('');

  useEffect(() => {
    api
      .get<DashboardFilterOptions>('/reports/dashboard/options')
      .then((r) => setOptions(r.data))
      .catch((e) => setError(apiError(e)));
  }, []);

  useEffect(() => {
    api
      .get<DashboardData>('/reports/dashboard', {
        params: { type, status, region },
      })
      .then((r) => setData(r.data))
      .catch((e) => setError(apiError(e)))
      .finally(() => setLoading(false));
  }, [region, status, type]);

  const updateFilter = (key: string, value: string) => {
    setLoading(true);
    setError('');
    if (key === 'type') setType(value);
    if (key === 'status') setStatus(value);
    if (key === 'region') setRegion(value);
  };

  return (
    <div>
      {error && <p className="entity-form__error mb-4">{error}</p>}

      <FilterBar
        values={{ type, status, region }}
        onChange={updateFilter}
        filters={[
          {
            key: 'type',
            label: 'Type',
            options: options.types.map((value) => ({ label: value, value })),
          },
          {
            key: 'status',
            label: 'Status',
            options: options.statuses.map((value) => ({ label: value, value })),
          },
          {
            key: 'region',
            label: 'Region',
            options: options.regions.map((value) => ({ label: value, value })),
          },
        ]}
      />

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
