'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/auth-client';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';

const PIN_KEY = 'transitops.sidebarPinned';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const expanded = pinned || hovered;

  useEffect(() => {
    setPinned(localStorage.getItem(PIN_KEY) === '1');
  }, []);

  const togglePin = () =>
    setPinned((p) => {
      const next = !p;
      localStorage.setItem(PIN_KEY, next ? '1' : '0');
      return next;
    });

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
      <Sidebar
        expanded={expanded}
        pinned={pinned}
        onEnter={() => setHovered(true)}
        onLeave={() => setHovered(false)}
        onTogglePin={togglePin}
      />
      {/* Content shifts to clear the floating sidebar (left gap 1rem + width + right gap 1rem). */}
      <div
        className={`flex flex-col min-h-screen transition-[margin] duration-300 ease-in-out ${
          expanded ? 'ml-64' : 'ml-24'
        }`}
      >
        <TopBar />
        <main className="flex-1 p-6 pr-8">{children}</main>
      </div>
    </div>
  );
}
