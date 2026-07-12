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
} from 'lucide-react';
import NavItem from './NavItem';
import { signOut, useSession } from '@/lib/auth-client';
import { ROLE_LABEL } from '@/lib/utils';
import type { Role } from '@/lib/types';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/vehicles', label: 'Vehicles', icon: Truck },
  { href: '/drivers', label: 'Drivers', icon: Users },
  { href: '/trips', label: 'Trips', icon: Route },
  { href: '/maintenance', label: 'Maintenance', icon: Wrench },
  { href: '/fuel', label: 'Fuel & Expenses', icon: Fuel },
  { href: '/reports', label: 'Reports', icon: BarChart3 },
];

export default function Sidebar() {
  const router = useRouter();
  const { data: session } = useSession();
  const user = session?.user as { name?: string; email?: string; role?: Role } | undefined;

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar__logo">TransitOps</div>
      <nav className="sidebar__nav">
        {NAV.map((n) => (
          <NavItem key={n.href} {...n} />
        ))}
      </nav>
      <div className="sidebar__footer">
        <div className="flex flex-col gap-2">
          <div>
            <div className="text-slate-700 font-medium truncate">{user?.name ?? 'User'}</div>
            <div className="text-slate-400 truncate">{user?.role ? ROLE_LABEL[user.role] : ''}</div>
          </div>
          <button className="btn-secondary justify-center" onClick={handleSignOut}>
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </div>
    </aside>
  );
}
