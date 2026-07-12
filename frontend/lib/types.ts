// Domain types mirroring the Prisma schema (kept in sync manually).

export type LegacyRole = 'FLEET_MANAGER' | 'DISPATCHER' | 'SAFETY_OFFICER' | 'FINANCIAL_ANALYST';
export type PlatformRole = 'SUPER_ADMIN' | 'ADMIN' | 'USER';
export type PermissionAction = 'VIEW' | 'CREATE' | 'UPDATE' | 'DELETE';
export type PermissionFeature =
  | 'DASHBOARD'
  | 'VEHICLES'
  | 'DRIVERS'
  | 'TRIPS'
  | 'MAINTENANCE'
  | 'FUEL'
  | 'EXPENSES'
  | 'REPORTS'
  | 'USERS'
  | 'ROLES'
  | 'SETTINGS';

export interface RolePermission {
  id: string;
  roleId: string;
  feature: PermissionFeature;
  action: PermissionAction;
  allowed: boolean;
}

export interface Role {
  id: string;
  companyId: string | null;
  name: string;
  description: string | null;
  isSystem: boolean;
  permissions: RolePermission[];
  _count?: { users: number };
}


export interface CurrentUser {
  id: string;
  email: string;
  name: string;
  platformRole: PlatformRole;
  companyId: string | null;
  roleId: string | null;
  roleName: string | null;
  permissions: string[];
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  platformRole: PlatformRole;
  companyId: string;
  roleId: string | null;
  role?: { name: string } | null;
  createdAt?: string;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

export interface CompanySettingsPayload {
  company: { id: string; name: string; email: string | null };
  settings: { id: string; companyId: string; name: string; email: string | null } | null;
}

export interface SmtpSettings {
  id: string;
  host: string;
  port: number;
  secure: boolean;
  username: string;
  fromEmail: string;
  fromName: string | null;
  hasPassword: boolean;
}
export type VehicleStatus = 'AVAILABLE' | 'ON_TRIP' | 'IN_SHOP' | 'RETIRED';
export type DriverStatus = 'AVAILABLE' | 'ON_TRIP' | 'OFF_DUTY' | 'SUSPENDED';
export type TripStatus = 'DRAFT' | 'DISPATCHED' | 'COMPLETED' | 'CANCELLED';
export type MaintenanceStatus = 'ACTIVE' | 'CLOSED';
export type ExpenseType = 'TOLL' | 'MAINTENANCE' | 'FUEL' | 'OTHER';

export type AnyStatus =
  | VehicleStatus
  | DriverStatus
  | TripStatus
  | MaintenanceStatus;

export interface Vehicle {
  id: string;
  companyId: string;
  registrationNumber: string;
  name: string;
  type: string;
  maxLoadCapacity: number;
  odometer: number;
  acquisitionCost: number;
  status: VehicleStatus;
  region: string | null;
  createdAt: string;
  documents?: VehicleDocument[];
}

export interface VehicleDocument {
  id: string;
  companyId: string;
  vehicleId: string;
  originalName: string;
  mimeType: string;
  bytes: number;
  cloudinaryPublicId: string;
  cloudinarySecureUrl: string;
  cloudinaryResourceType: string;
  createdAt: string;
}

export interface Driver {
  id: string;
  companyId: string;
  name: string;
  licenseNumber: string;
  licenseCategory: string;
  licenseExpiry: string;
  contactNumber: string;
  safetyScore: number;
  status: DriverStatus;
  createdAt: string;
}

export interface Trip {
  id: string;
  companyId: string;
  source: string;
  destination: string;
  vehicleId: string;
  driverId: string;
  cargoWeight: number;
  plannedDistance: number;
  finalOdometer: number | null;
  fuelConsumed: number | null;
  revenue: number;
  status: TripStatus;
  vehicle?: Vehicle;
  driver?: Driver;
  createdAt: string;
  completedAt: string | null;
}

export interface MaintenanceLog {
  id: string;
  companyId: string;
  vehicleId: string;
  type: string;
  description: string | null;
  cost: number;
  status: MaintenanceStatus;
  vehicle?: Vehicle;
  createdAt: string;
  closedAt: string | null;
}

export interface FuelLog {
  id: string;
  companyId: string;
  vehicleId: string;
  liters: number;
  cost: number;
  date: string;
  vehicle?: Vehicle;
}

export interface Expense {
  id: string;
  companyId: string;
  vehicleId: string;
  type: ExpenseType;
  amount: number;
  description: string | null;
  date: string;
  vehicle?: Vehicle;
}

export interface DashboardData {
  kpis: {
    activeTrips: number;
    fleetUtilization: number;
    vehiclesInMaintenance: number;
    driversOnDuty: number;
  };
  fleetStatus: { available: number; onTrip: number; inShop: number };
  totals: { vehicles: number; drivers: number; trips: number; completedTrips: number };
  recentTrips: Trip[];
  updatedAt: string;
}

export interface DashboardFilterOptions {
  types: string[];
  statuses: VehicleStatus[];
  regions: string[];
}

export interface AnalyticsData {
  fuelEfficiency: { name: string; efficiency: number }[];
  costBreakdown: { name: string; fuel: number; maintenance: number }[];
  utilizationTrend: { month: string; trips: number }[];
  roi: {
    id: string;
    name: string;
    registrationNumber: string;
    fuelCost: number;
    maintenanceCost: number;
    revenue: number;
    acquisitionCost: number;
    efficiency: number;
    roi: number;
    trips: number;
  }[];
}
