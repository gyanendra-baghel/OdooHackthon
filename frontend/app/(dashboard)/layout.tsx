'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/auth-client';
import MainLayout from '@/components/layout/MainLayout';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && !session) router.replace('/login');
  }, [session, isPending, router]);

  if (isPending) {
    return (
      <div className="auth-shell">
        <p className="text-slate-400 dark:text-slate-500 text-sm">Loading…</p>
      </div>
    );
  }
  if (!session) return null;

  return <MainLayout>{children}</MainLayout>;
}
