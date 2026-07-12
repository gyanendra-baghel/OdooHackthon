'use client';

import { usePathname } from 'next/navigation';
import { useSession } from '@/lib/auth-client';
import { ROLE_LABEL } from '@/lib/utils';
import type { Role } from '@/lib/types';
import { Truck, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';

const TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/vehicles': 'Vehicles',
  '/drivers': 'Drivers',
  '/trips': 'Trips',
  '/maintenance': 'Maintenance',
  '/fuel': 'Fuel & Expenses',
  '/reports': 'Reports',
};

interface TopBarProps {
  pinned: boolean;
  onTogglePin: () => void;
}

export default function TopBar({ pinned, onTogglePin }: TopBarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = (session?.user as { role?: Role } | undefined)?.role;
  const title = TITLES[Object.keys(TITLES).find((k) => pathname.startsWith(k)) ?? ''] ?? 'TransitOps';

  return (
    <header className="topbar fixed top-0 left-0 right-0 z-40 !pl-3">
      <div className="flex items-center gap-3">
        {/* Sidebar Toggle Button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onTogglePin}
          title={pinned ? 'Collapse sidebar' : 'Expand sidebar'}
          className="h-8 w-8 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 shrink-0 cursor-pointer"
        >
          <Menu size={18} />
        </Button>

        {/* Logo Section */}
        <div className="flex items-center gap-2 mr-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-md bg-blue-600 text-white shrink-0">
            <Truck size={16} />
          </div>
          <span className="font-bold text-slate-800 dark:text-slate-100 tracking-tight hidden sm:inline-block text-sm">
            TransitOps
          </span>
        </div>

        {/* Separator and Title */}
        <span className="text-slate-300 dark:text-slate-700 hidden sm:inline text-xs font-light">|</span>
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{title}</span>
      </div>

      {role && <span className="status-badge status-badge--blue text-xs font-semibold">{ROLE_LABEL[role]}</span>}
    </header>
  );
}


