import { statusVariant, prettyStatus } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const STATUS_CLASS: Record<string, string> = {
  green: 'bg-green-50 text-green-700 ring-green-200 hover:bg-green-50',
  blue: 'bg-blue-50 text-blue-700 ring-blue-200 hover:bg-blue-50',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200 hover:bg-amber-50',
  red: 'bg-red-50 text-red-700 ring-red-200 hover:bg-red-50',
  slate: 'bg-slate-100 text-slate-600 ring-slate-200 hover:bg-slate-100',
};

export default function StatusBadge({ status }: { status: string }) {
  const variant = statusVariant(status);

  return (
    <Badge variant="outline" className={cn('ring-1', STATUS_CLASS[variant])}>
      {prettyStatus(status)}
    </Badge>
  );
}
