import clsx, { type ClassValue } from 'clsx';
import type { AnyStatus, ExpenseType, Role } from './types';

export const cn = (...inputs: ClassValue[]) => clsx(inputs);

export const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

export const num = (n: number, digits = 0) =>
  new Intl.NumberFormat('en-IN', { maximumFractionDigits: digits }).format(n || 0);

export const fmtDate = (d: string | Date | null | undefined) => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

// Status -> badge color variant (per design spec).
const STATUS_VARIANT: Record<string, string> = {
  AVAILABLE: 'green',
  ON_TRIP: 'blue',
  IN_SHOP: 'amber',
  RETIRED: 'slate',
  SUSPENDED: 'red',
  OFF_DUTY: 'slate',
  DRAFT: 'slate',
  DISPATCHED: 'blue',
  COMPLETED: 'green',
  CANCELLED: 'red',
  ACTIVE: 'amber',
  CLOSED: 'slate',
};

export const statusVariant = (status: AnyStatus | string) => STATUS_VARIANT[status] ?? 'slate';

export const prettyStatus = (status: string) =>
  status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

export const ROLE_LABEL: Record<Role, string> = {
  FLEET_MANAGER: 'Fleet Manager',
  DISPATCHER: 'Dispatcher',
  SAFETY_OFFICER: 'Safety Officer',
  FINANCIAL_ANALYST: 'Financial Analyst',
};

export const EXPENSE_TYPES: ExpenseType[] = ['TOLL', 'MAINTENANCE', 'FUEL', 'OTHER'];

// Days until license expiry -> badge tier.
export function expiryTier(expiry: string | Date): 'ok' | 'warning' | 'expired' {
  const days = Math.ceil((new Date(expiry).getTime() - Date.now()) / 86400000);
  if (days < 0) return 'expired';
  if (days <= 30) return 'warning';
  return 'ok';
}
