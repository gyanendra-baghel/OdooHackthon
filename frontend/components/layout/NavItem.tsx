'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { LucideIcon } from 'lucide-react';

export default function NavItem({
  href,
  label,
  icon: Icon,
  expanded,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  expanded: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
  return (
    <Link
      href={href}
      title={label}
      onClick={onNavigate}
      className={`nav-item ${active ? 'nav-item--active' : ''} ${expanded ? '' : 'justify-center'}`}
    >
      <Icon size={18} className="shrink-0" />
      <span
        className={`whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${
          expanded ? 'opacity-100 w-auto' : 'opacity-0 w-0'
        }`}
      >
        {label}
      </span>
    </Link>
  );
}
