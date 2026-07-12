import Sparkline from './Sparkline';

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
    <div className="kpi-card">
      <span className="kpi-card__label">{label}</span>
      <span className="kpi-card__value">{value}</span>
      {delta && (
        <span className={`kpi-card__delta kpi-card__delta--${deltaDirection ?? 'up'}`}>
          {deltaDirection === 'down' ? '▼' : '▲'} {delta}
        </span>
      )}
      {sparklineData && sparklineData.length > 0 && (
        <Sparkline data={sparklineData} color={sparklineColor} />
      )}
    </div>
  );
}
