import { statusVariant, prettyStatus } from '@/lib/utils';

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`status-badge status-badge--${statusVariant(status)}`}>
      {prettyStatus(status)}
    </span>
  );
}
