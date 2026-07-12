'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';

const PIN_KEY = 'transitops.sidebarPinned';

interface MainLayoutProps {
  children: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const expanded = pinned || hovered;
  const pathname = usePathname();

  useEffect(() => {
    setPinned(localStorage.getItem(PIN_KEY) === '1');
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const togglePin = () =>
    setPinned((p) => {
      const next = !p;
      localStorage.setItem(PIN_KEY, next ? '1' : '0');
      return next;
    });

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <TopBar
        pinned={pinned}
        onTogglePin={togglePin}
        onOpenMobile={() => setMobileOpen(true)}
      />
      <div className="flex flex-1 pt-12">
        {/* Mobile backdrop */}
        {mobileOpen && (
          <div
            className="fixed inset-0 top-12 z-30 bg-slate-900/40 md:hidden"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
        )}
        <Sidebar
          expanded={expanded}
          mobileOpen={mobileOpen}
          onEnter={() => setHovered(true)}
          onLeave={() => setHovered(false)}
          onCloseMobile={() => setMobileOpen(false)}
        />
        <main
          className={`flex-1 min-w-0 transition-[margin] duration-300 ease-in-out ml-0 ${
            expanded ? 'md:ml-56' : 'md:ml-16'
          }`}
        >
          <div className="p-4 md:p-5">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

