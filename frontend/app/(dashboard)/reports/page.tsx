'use client';

import { useEffect, useState } from 'react';
import { api, apiError } from '@/lib/api';
import type { AnalyticsData } from '@/lib/types';
import SectionCard from '@/components/shared/SectionCard';
import FuelEfficiencyChart from '@/components/reports/FuelEfficiencyChart';
import CostBreakdownChart from '@/components/reports/CostBreakdownChart';
import UtilizationChart from '@/components/reports/UtilizationChart';
import ROITable from '@/components/reports/ROITable';
import ExportButton from '@/components/reports/ExportButton';

export default function ReportsPage() {
  const [data, setData] = useState<AnalyticsData>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<AnalyticsData>('/reports/analytics')
      .then((r) => setData(r.data))
      .catch((e) => setError(apiError(e)))
      .finally(() => setLoading(false));
  }, []);

  const skeleton = <div className="h-64 animate-pulse bg-slate-100 rounded" />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Reports & Analytics</h1>
          <p className="page-header__subtitle">Fleet efficiency, cost, utilization and ROI</p>
        </div>
        <ExportButton />
      </div>

      {error && <p className="entity-form__error mb-4">{error}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <SectionCard title="Which vehicles burn fuel most efficiently? (km / L)">
          {loading || !data ? skeleton : <FuelEfficiencyChart data={data.fuelEfficiency} />}
        </SectionCard>
        <SectionCard title="Where is operating cost concentrated? (Fuel vs Maintenance)">
          {loading || !data ? skeleton : <CostBreakdownChart data={data.costBreakdown} />}
        </SectionCard>
        <SectionCard title="Is fleet activity trending up or down? (Completed trips / month)">
          {loading || !data ? skeleton : <UtilizationChart data={data.utilizationTrend} />}
        </SectionCard>
        <SectionCard title="Which vehicles earn their keep? (ROI)">
          {loading || !data ? skeleton : <ROITable data={data.roi} />}
        </SectionCard>
      </div>
    </div>
  );
}
