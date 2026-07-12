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
} from 'lucide-react';
import NavItem from './NavItem';
import { signOut } from '@/lib/auth-client';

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

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  return (
    <aside
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className={`fixed top-12 bottom-0 left-0 z-30 bg-white border-r border-slate-200
        flex flex-col overflow-hidden transition-[width] duration-300 ease-in-out ${expanded ? 'w-56' : 'w-16'}`}
    >
      {/* Nav */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 flex flex-col gap-0.5 px-2">
        {NAV.map((n) => (
          <NavItem key={n.href} {...n} expanded={expanded} />
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-100 p-2 flex flex-col gap-0.5 shrink-0">
        {/* Dark mode switcher (disabled for now) */}
        <div
          title="Dark mode (coming soon)"
          className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-slate-400 opacity-40 cursor-not-allowed w-full"
        >
          <Moon size={18} className="shrink-0" />
          <span
            className={`whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${
              expanded ? 'opacity-100 w-auto' : 'opacity-0 w-0'
            }`}
          >
            Dark Mode
          </span>
        </div>

        {/* Sign out */}
        <button
          onClick={handleSignOut}
          title="Sign out"
          className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors w-full cursor-pointer text-left"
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

