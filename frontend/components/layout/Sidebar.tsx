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
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import NavItem from './NavItem';
import { signOut } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';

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
  pinned: boolean;
  onEnter: () => void;
  onLeave: () => void;
  onTogglePin: () => void;
}

export default function Sidebar({ expanded, pinned, onEnter, onLeave, onTogglePin }: Props) {
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  return (
    <aside
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className={`fixed top-4 bottom-4 left-4 z-30 bg-white border border-slate-200 rounded-xl shadow-sm
        flex flex-col overflow-hidden transition-[width] duration-300 ease-in-out ${expanded ? 'w-56' : 'w-16'}`}
    >
      {/* Logo + pin toggle */}
      <div className="flex items-center h-14 px-3 border-b border-slate-200 gap-2 shrink-0">
        <div className="flex items-center justify-center w-9 h-9 shrink-0 rounded-md bg-blue-600 text-white">
          <Truck size={18} />
        </div>
        <span
          className={`text-base font-bold text-slate-800 tracking-tight whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${
            expanded ? 'opacity-100 w-auto' : 'opacity-0 w-0'
          }`}
        >
          TransitOps
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={onTogglePin}
          title={pinned ? 'Unpin sidebar' : 'Keep sidebar open'}
          className={`ml-auto shrink-0 ${expanded ? '' : 'hidden'}`}
        >
          {pinned ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}
        </Button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 flex flex-col gap-0.5 px-2">
        {NAV.map((n) => (
          <NavItem key={n.href} {...n} expanded={expanded} />
        ))}
      </nav>

      {/* Footer */}
      <div className="p-2 flex flex-col gap-2 shrink-0">
        <div className="flex items-center gap-1">
          {/* Dark mode — disabled for now */}
          <Button
            variant="ghost"
            size="icon"
            disabled
            title="Dark mode (coming soon)"
            className="opacity-40 cursor-not-allowed"
          >
            <Moon size={16} />
          </Button>
          {expanded && <span className="text-xs text-slate-400 ml-1">Dark Mode</span>}
        </div>
      </div>

      <div className="border-t border-slate-200 p-2 flex flex-col gap-2 shrink-0">
        <div className={`flex items-center gap-1 ${expanded ? "justify-start" : "flex-col"}`}>
          <Button variant="ghost" size="icon" onClick={handleSignOut} title="Sign out">
            <LogOut size={16} />
          </Button>
          {expanded && <span className="text-xs text-slate-400 ml-1">Sign out</span>}
        </div>
      </div>
    </aside>
  );
}
