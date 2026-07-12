import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export default function SectionCard({
  title,
  children,
  className = '',
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn('rounded-lg', className)}>
      {title && (
        <CardHeader className="pb-0">
          <CardTitle className="text-sm font-semibold text-slate-600">{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent className={title ? 'pt-0' : undefined}>{children}</CardContent>
    </Card>
  );
}
