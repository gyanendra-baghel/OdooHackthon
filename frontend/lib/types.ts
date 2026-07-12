// Domain types mirroring the Prisma schema (kept in sync manually).

export type Role = 'FLEET_MANAGER' | 'DISPATCHER' | 'SAFETY_OFFICER' | 'FINANCIAL_ANALYST';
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
  registrationNumber: string;
  name: string;
  type: string;
  maxLoadCapacity: number;
  odometer: number;
  acquisitionCost: number;
  status: VehicleStatus;
  region: string | null;
  createdAt: string;
}

export interface Driver {
  id: string;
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
  vehicleId: string;
  liters: number;
  cost: number;
  date: string;
  vehicle?: Vehicle;
}

export interface Expense {
  id: string;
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
