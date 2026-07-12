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
  UserCog,
  Settings,
} from 'lucide-react';
import NavItem from './NavItem';
import { signOut } from '@/lib/auth-client';
import { useTheme } from '@/lib/theme-context';
import { can } from '@/lib/permissions';
import { useCurrentUser } from '@/lib/use-current-user';
import type { PermissionFeature } from '@/lib/types';

const NAV: Array<{ href: string; label: string; icon: typeof LayoutDashboard; feature: PermissionFeature }> = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, feature: 'DASHBOARD' },
  { href: '/vehicles', label: 'Vehicles', icon: Truck, feature: 'VEHICLES' },
  { href: '/drivers', label: 'Drivers', icon: Users, feature: 'DRIVERS' },
  { href: '/trips', label: 'Trips', icon: Route, feature: 'TRIPS' },
  { href: '/maintenance', label: 'Maintenance', icon: Wrench, feature: 'MAINTENANCE' },
  { href: '/fuel', label: 'Fuel & Expenses', icon: Fuel, feature: 'FUEL' },
  { href: '/reports', label: 'Reports', icon: BarChart3, feature: 'REPORTS' },
  { href: '/users', label: 'Users', icon: UserCog, feature: 'USERS' },
  { href: '/settings', label: 'Settings', icon: Settings, feature: 'SETTINGS' },
];

interface Props {
  expanded: boolean;
  mobileOpen: boolean;
  onEnter: () => void;
  onLeave: () => void;
  onCloseMobile: () => void;
}

export default function Sidebar({ expanded, mobileOpen, onEnter, onLeave, onCloseMobile }: Props) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { user } = useCurrentUser();
  const visibleNav = NAV.filter((n) => can(user, n.feature, 'VIEW'));

  // Labels visible when desktop-expanded OR mobile drawer open
  const labelsOpen = expanded || mobileOpen;

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  return (
    <aside
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className={`fixed top-12 bottom-0 left-0 z-40 bg-sidebar border-r border-sidebar-border
        flex flex-col overflow-hidden transition-[width,transform] duration-300 ease-in-out
        w-56 ${expanded ? 'md:w-56' : 'md:w-16'}
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}
    >
      {/* Nav */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 flex flex-col gap-0.5 px-2">
        {visibleNav.map((n) => (
          <NavItem
            key={n.href}
            href={n.href}
            label={n.label}
            icon={n.icon}
            expanded={labelsOpen}
            onNavigate={onCloseMobile}
          />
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
              labelsOpen ? 'opacity-100 w-auto' : 'opacity-0 w-0'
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
              labelsOpen ? 'opacity-100 w-auto' : 'opacity-0 w-0'
            }`}
          >
            Sign out
          </span>
        </button>
      </div>
    </aside>
  );
}

