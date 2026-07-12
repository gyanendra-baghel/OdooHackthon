import Sparkline from './Sparkline';
import { Card, CardContent } from '@/components/ui/card';

interface Props {
  label: string;
  value: string | number;
  delta?: string;
  deltaDirection?: 'up' | 'down';
  sparklineData?: number[];
  sparklineColor?: string;
}

export default function KPICard({ label, value, delta, deltaDirection, sparklineData, sparklineColor }: Props) {
  return (
    <Card className="rounded-lg">
      <CardContent className="flex flex-col gap-1 px-5 py-4">
        <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>
        <span className="text-3xl font-bold leading-none text-slate-800 dark:text-slate-100">{value}</span>
        {delta && (
          <span className={`kpi-card__delta kpi-card__delta--${deltaDirection ?? 'up'}`}>
            {deltaDirection === 'down' ? '▼' : '▲'} {delta}
          </span>
        )}
        {sparklineData && sparklineData.length > 0 && (
          <Sparkline data={sparklineData} color={sparklineColor} />
        )}
      </CardContent>
    </Card>
  );
}
