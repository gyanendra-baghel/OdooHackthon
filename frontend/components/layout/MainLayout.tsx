'use client';

import { useEffect, useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';

const PIN_KEY = 'transitops.sidebarPinned';

interface MainLayoutProps {
  children: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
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

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <TopBar pinned={pinned} onTogglePin={togglePin} />
      <div className="flex flex-1 pt-12">
        <Sidebar
          expanded={expanded}
          onEnter={() => setHovered(true)}
          onLeave={() => setHovered(false)}
        />
        <main
          className={`flex-1 transition-[margin] duration-300 ease-in-out ${
            expanded ? 'ml-56' : 'ml-16'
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

