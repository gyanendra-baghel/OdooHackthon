import { statusVariant, prettyStatus } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const STATUS_CLASS: Record<string, string> = {
  green: 'bg-green-50 text-green-700 ring-green-200 hover:bg-green-50 dark:bg-green-950/40 dark:text-green-400 dark:ring-green-900/50 dark:hover:bg-green-950/40',
  blue: 'bg-blue-50 text-blue-700 ring-blue-200 hover:bg-blue-50 dark:bg-blue-950/40 dark:text-blue-400 dark:ring-blue-900/50 dark:hover:bg-blue-950/40',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200 hover:bg-amber-50 dark:bg-amber-950/40 dark:text-amber-400 dark:ring-amber-900/50 dark:hover:bg-amber-950/40',
  red: 'bg-red-50 text-red-700 ring-red-200 hover:bg-red-50 dark:bg-red-950/40 dark:text-red-400 dark:ring-red-900/50 dark:hover:bg-red-950/40',
  slate: 'bg-slate-100 text-slate-600 ring-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700/50 dark:hover:bg-slate-800',
};

export default function StatusBadge({ status }: { status: string }) {
  const variant = statusVariant(status);

  return (
    <Badge variant="outline" className={cn('ring-1', STATUS_CLASS[variant])}>
      {prettyStatus(status)}
    </Badge>
  );
}
