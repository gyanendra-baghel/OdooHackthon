'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/auth-client';

export default function Home() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending) return;
    router.replace(session ? '/dashboard' : '/login');
  }, [session, isPending, router]);

  return (
    <div className="auth-shell">
      <p className="text-slate-400 dark:text-slate-500 text-sm">Loading TransitOps…</p>
    </div>
  );
}
