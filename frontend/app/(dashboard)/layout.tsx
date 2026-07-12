'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/auth-client';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && !session) router.replace('/login');
  }, [session, isPending, router]);

  if (isPending) {
    return (
      <div className="auth-shell">
        <p className="text-slate-400 text-sm">Loading…</p>
      </div>
    );
  }
  if (!session) return null;

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="ml-56 flex flex-col min-h-screen">
        <TopBar />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
