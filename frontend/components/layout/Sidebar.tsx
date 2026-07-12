'use client';

import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Truck,
  Users,
  Route,
  Wrench,
  Fuel,
  BarChart3,
  LogOut,
  Moon,
  Sun,
} from 'lucide-react';
import NavItem from './NavItem';
import { signOut } from '@/lib/auth-client';
import { useTheme } from '@/lib/theme-context';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/vehicles', label: 'Vehicles', icon: Truck },
  { href: '/drivers', label: 'Drivers', icon: Users },
  { href: '/trips', label: 'Trips', icon: Route },
  { href: '/maintenance', label: 'Maintenance', icon: Wrench },
  { href: '/fuel', label: 'Fuel & Expenses', icon: Fuel },
  { href: '/reports', label: 'Reports', icon: BarChart3 },
];

interface Props {
  expanded: boolean;
  onEnter: () => void;
  onLeave: () => void;
}

export default function Sidebar({ expanded, onEnter, onLeave }: Props) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  return (
    <aside
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className={`fixed top-12 bottom-0 left-0 z-30 bg-sidebar border-r border-sidebar-border
        flex flex-col overflow-hidden transition-[width] duration-300 ease-in-out ${expanded ? 'w-56' : 'w-16'}`}
    >
      {/* Nav */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 flex flex-col gap-0.5 px-2">
        {NAV.map((n) => (
          <NavItem key={n.href} {...n} expanded={expanded} />
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-sidebar-border p-2 flex flex-col gap-0.5 shrink-0">
        {/* Dark mode switcher */}
        <button
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors w-full cursor-pointer text-left"
        >
          {theme === 'dark' ? (
            <Sun size={18} className="shrink-0 text-amber-500" />
          ) : (
            <Moon size={18} className="shrink-0 text-slate-500" />
          )}
          <span
            className={`whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${
              expanded ? 'opacity-100 w-auto' : 'opacity-0 w-0'
            }`}
          >
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </span>
        </button>

        {/* Sign out */}
        <button
          onClick={handleSignOut}
          title="Sign out"
          className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-slate-500 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/30 dark:hover:text-red-400 transition-colors w-full cursor-pointer text-left"
        >
          <LogOut size={18} className="shrink-0" />
          <span
            className={`whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${
              expanded ? 'opacity-100 w-auto' : 'opacity-0 w-0'
            }`}
          >
            Sign out
          </span>
        </button>
      </div>
    </aside>
  );
}

