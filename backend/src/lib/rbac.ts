export const FEATURES = [
  'DASHBOARD',
  'VEHICLES',
  'DRIVERS',
  'TRIPS',
  'MAINTENANCE',
  'FUEL',
  'EXPENSES',
  'REPORTS',
  'USERS',
  'ROLES',
  'SETTINGS',
] as const;

export const ACTIONS = ['VIEW', 'CREATE', 'UPDATE', 'DELETE'] as const;

export type PermissionFeature = (typeof FEATURES)[number];
export type PermissionAction = (typeof ACTIONS)[number];

const ALL_PERMISSIONS = FEATURES.reduce((acc, feature) => {
  acc[feature] = [...ACTIONS];
  return acc;
}, {} as Record<PermissionFeature, PermissionAction[]>);

export const DEFAULT_ROLE_PERMISSIONS: Record<string, Partial<Record<PermissionFeature, PermissionAction[]>>> = {
  Admin: ALL_PERMISSIONS,
  'Fleet Manager': {
    DASHBOARD: ['VIEW'],
    VEHICLES: ['VIEW', 'CREATE', 'UPDATE', 'DELETE'],
    DRIVERS: ['VIEW', 'CREATE', 'UPDATE', 'DELETE'],
    REPORTS: ['VIEW'],
  },
  Dispatcher: {
    DASHBOARD: ['VIEW'],
    VEHICLES: ['VIEW'],
    TRIPS: ['VIEW', 'CREATE', 'UPDATE', 'DELETE'],
  },
  'Safety Officer': {
    DASHBOARD: ['VIEW'],
    DRIVERS: ['VIEW', 'CREATE', 'UPDATE', 'DELETE'],
    TRIPS: ['VIEW'],
  },
  'Financial Analyst': {
    DASHBOARD: ['VIEW'],
    VEHICLES: ['VIEW'],
    FUEL: ['VIEW', 'CREATE', 'UPDATE', 'DELETE'],
    EXPENSES: ['VIEW', 'CREATE', 'UPDATE', 'DELETE'],
    REPORTS: ['VIEW'],
  },
};

export function normalizePermissions(input: Array<{ feature: string; action: string; allowed: boolean }>) {
  return input.filter((p) => p.allowed).map((p) => `${p.feature}:${p.action}`);
}

export function permissionKey(feature: string, action: string) {
  return `${feature}:${action}`;
}
