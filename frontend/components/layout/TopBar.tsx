'use client';

import { usePathname } from 'next/navigation';
import { useSession } from '@/lib/auth-client';
import { ROLE_LABEL } from '@/lib/utils';
import type { Role } from '@/lib/types';

const TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/vehicles': 'Vehicles',
  '/drivers': 'Drivers',
  '/trips': 'Trips',
  '/maintenance': 'Maintenance',
  '/fuel': 'Fuel & Expenses',
  '/reports': 'Reports',
};

export default function TopBar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = (session?.user as { role?: Role } | undefined)?.role;
  const title = TITLES[Object.keys(TITLES).find((k) => pathname.startsWith(k)) ?? ''] ?? 'TransitOps';

  return (
    <header className="topbar">
      <span className="text-sm font-medium text-slate-700">{title}</span>
      {role && <span className="status-badge status-badge--blue">{ROLE_LABEL[role]}</span>}
    </header>
  );
}
