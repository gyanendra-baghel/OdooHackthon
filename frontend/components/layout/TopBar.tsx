'use client';

import { usePathname } from 'next/navigation';
import { useCurrentUser } from '@/lib/use-current-user';
import { Menu, User } from 'lucide-react';
import { Button } from '@/components/ui/button';

const TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/vehicles': 'Vehicles',
  '/drivers': 'Drivers',
  '/trips': 'Trips',
  '/maintenance': 'Maintenance',
  '/fuel': 'Fuel & Expenses',
  '/reports': 'Reports',
  '/settings': 'Settings',
};

interface TopBarProps {
  pinned: boolean;
  onTogglePin: () => void;
  onOpenMobile: () => void;
}

export default function TopBar({ pinned, onTogglePin, onOpenMobile }: TopBarProps) {
  const pathname = usePathname();
  const { user } = useCurrentUser();
  const title = TITLES[Object.keys(TITLES).find((k) => pathname.startsWith(k)) ?? ''] ?? 'TransitOps';

  return (
    <header className="topbar fixed top-0 left-0 right-0 z-40 !pl-3">
      <div className="flex items-center gap-3">
        {/* Mobile drawer toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onOpenMobile}
          title="Open menu"
          className="h-8 w-8 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 shrink-0 cursor-pointer md:hidden"
        >
          <Menu size={18} />
        </Button>

        {/* Desktop sidebar pin toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onTogglePin}
          title={pinned ? 'Collapse sidebar' : 'Expand sidebar'}
          className="h-8 w-8 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 shrink-0 cursor-pointer hidden md:inline-flex"
        >
          <Menu size={18} />
        </Button>

        {/* Logo Section */}
        <div className="flex items-center gap-2 mr-2">
          <img 
            src="/logo.png" 
            alt="TransitOps Logo" 
            className="w-8 h-8 object-contain dark:invert shrink-0" 
          />
          <span className="font-bold text-slate-800 dark:text-slate-100 tracking-tight hidden sm:inline-block text-sm">
            TransitOps
          </span>
        </div>

        {/* Separator and Title */}
        <span className="text-slate-300 dark:text-slate-700 hidden sm:inline text-xs font-light">|</span>
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{title}</span>
      </div>

      {user && (
        <div className="flex items-center gap-2 mr-2">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
            {user.roleName || user.platformRole}
          </span>
          <div 
            className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-slate-100 transition-colors cursor-pointer"
            title={`${user.roleName || user.platformRole}`}
          >
            <User size={16} />
          </div>
        </div>
      )}
    </header>
  );
}


