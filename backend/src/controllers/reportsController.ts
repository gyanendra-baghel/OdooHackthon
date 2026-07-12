import { Request, Response } from 'express';
import { Prisma, VehicleStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { asyncHandler, ApiError, str } from '../lib/http';

const VEHICLE_STATUSES: VehicleStatus[] = ['AVAILABLE', 'ON_TRIP', 'IN_SHOP', 'RETIRED'];

function companyId(req: Request) {
  const id = req.user?.companyId;
  if (!id) throw new ApiError(403, 'Company context required');
  return id;
}

function cleanQueryValue(value: unknown) {
  const parsed = str(value)?.trim();
  return parsed || undefined;
}

function dashboardVehicleWhere(req: Request): Prisma.VehicleWhereInput {
  const type = cleanQueryValue(req.query.type);
  const status = cleanQueryValue(req.query.status);
  const region = cleanQueryValue(req.query.region);
  return {
    companyId: companyId(req),
    ...(type ? { type } : {}),
    ...(status && VEHICLE_STATUSES.includes(status as VehicleStatus) ? { status: status as VehicleStatus } : {}),
    ...(region ? { region } : {}),
  };
}

export const getDashboardOptions = asyncHandler(async (req: Request, res: Response) => {
  const cid = companyId(req);
  const [types, regions] = await Promise.all([
    prisma.vehicle.findMany({ distinct: ['type'], select: { type: true }, where: { companyId: cid, NOT: { type: '' } }, orderBy: { type: 'asc' } }),
    prisma.vehicle.findMany({ distinct: ['region'], select: { region: true }, where: { companyId: cid, region: { not: null } }, orderBy: { region: 'asc' } }),
  ]);
  res.json({ types: types.map((v) => v.type).filter(Boolean), statuses: VEHICLE_STATUSES, regions: regions.map((v) => v.region).filter(Boolean) });
});

export const getDashboard = asyncHandler(async (req: Request, res: Response) => {
  const cid = companyId(req);
  const vehicleWhere = dashboardVehicleWhere(req);
  const filtersActive = Object.keys(vehicleWhere).some((key) => key !== 'companyId');
  const vehicles = await prisma.vehicle.findMany({ where: vehicleWhere });
  const vehicleIds = vehicles.map((v) => v.id);
  const tripWhere: Prisma.TripWhereInput = filtersActive ? { companyId: cid, vehicleId: { in: vehicleIds } } : { companyId: cid };
  const filteredDriverWhere: Prisma.DriverWhereInput = { companyId: cid, status: { in: ['AVAILABLE', 'ON_TRIP'] }, trips: { some: { vehicleId: { in: vehicleIds } } } };

  const [totalDrivers, driversOnDuty, activeTrips, inShop, recentTrips, tripsTotal, completedTotal] = await Promise.all([
    filtersActive ? prisma.driver.count({ where: { companyId: cid, trips: { some: { vehicleId: { in: vehicleIds } } } } }) : prisma.driver.count({ where: { companyId: cid } }),
    filtersActive ? prisma.driver.count({ where: filteredDriverWhere }) : prisma.driver.count({ where: { companyId: cid, status: { in: ['AVAILABLE', 'ON_TRIP'] } } }),
    prisma.trip.count({ where: { ...tripWhere, status: 'DISPATCHED' } }),
    prisma.vehicle.count({ where: { ...vehicleWhere, status: 'IN_SHOP' } }),
    prisma.trip.findMany({ where: tripWhere, include: { vehicle: true, driver: true }, orderBy: { createdAt: 'desc' }, take: 10 }),
    prisma.trip.count({ where: tripWhere }),
    prisma.trip.count({ where: { ...tripWhere, status: 'COMPLETED' } }),
  ]);

  const fleetSize = vehicles.filter((v) => v.status !== 'RETIRED').length;
  const onTrip = vehicles.filter((v) => v.status === 'ON_TRIP').length;
  const available = vehicles.filter((v) => v.status === 'AVAILABLE').length;
  const utilization = fleetSize > 0 ? Math.round((onTrip / fleetSize) * 100) : 0;

  res.json({
    kpis: { activeTrips, fleetUtilization: utilization, vehiclesInMaintenance: inShop, driversOnDuty },
    fleetStatus: { available, onTrip, inShop },
    totals: { vehicles: vehicles.length, drivers: totalDrivers, trips: tripsTotal, completedTrips: completedTotal },
    recentTrips,
    updatedAt: new Date().toISOString(),
  });
});

export const getAnalytics = asyncHandler(async (req: Request, res: Response) => {
  const cid = companyId(req);
  const vehicles = await prisma.vehicle.findMany({ where: { companyId: cid }, include: { fuelLogs: true, maintenanceLogs: true, trips: true } });
  const perVehicle = vehicles.map((v) => {
    const fuelCost = v.fuelLogs.reduce((s, f) => s + f.cost, 0);
    const liters = v.fuelLogs.reduce((s, f) => s + f.liters, 0);
    const maintenanceCost = v.maintenanceLogs.reduce((s, m) => s + m.cost, 0);
    const completed = v.trips.filter((t) => t.status === 'COMPLETED');
    const distance = completed.reduce((s, t) => s + t.plannedDistance, 0);
    const revenue = completed.reduce((s, t) => s + t.revenue, 0);
    const efficiency = liters > 0 ? distance / liters : 0;
    const roi = v.acquisitionCost > 0 ? ((revenue - (maintenanceCost + fuelCost)) / v.acquisitionCost) * 100 : 0;
    return { id: v.id, name: v.name, registrationNumber: v.registrationNumber, fuelCost, maintenanceCost, revenue, acquisitionCost: v.acquisitionCost, efficiency: Math.round(efficiency * 100) / 100, roi: Math.round(roi * 100) / 100, trips: completed.length };
  });

  const allTrips = await prisma.trip.findMany({ where: { companyId: cid, status: 'COMPLETED' } });
  const byMonth: Record<string, number> = {};
  for (const t of allTrips) {
    const d = t.completedAt ?? t.createdAt;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    byMonth[key] = (byMonth[key] || 0) + 1;
  }
  const utilizationTrend = Object.entries(byMonth).sort(([a], [b]) => a.localeCompare(b)).map(([month, trips]) => ({ month, trips }));

  res.json({ fuelEfficiency: perVehicle.map((v) => ({ name: v.name, efficiency: v.efficiency })), costBreakdown: perVehicle.map((v) => ({ name: v.name, fuel: v.fuelCost, maintenance: v.maintenanceCost })), utilizationTrend, roi: perVehicle });
});

export const exportCsv = asyncHandler(async (req: Request, res: Response) => {
  const vehicles = await prisma.vehicle.findMany({ where: { companyId: companyId(req) }, include: { fuelLogs: true, maintenanceLogs: true, trips: true } });
  const header = 'Vehicle,Registration,Revenue,MaintenanceCost,FuelCost,AcquisitionCost,ROI%';
  const rows = vehicles.map((v) => {
    const fuelCost = v.fuelLogs.reduce((s, f) => s + f.cost, 0);
    const maintenanceCost = v.maintenanceLogs.reduce((s, m) => s + m.cost, 0);
    const revenue = v.trips.filter((t) => t.status === 'COMPLETED').reduce((s, t) => s + t.revenue, 0);
    const roi = v.acquisitionCost > 0 ? ((revenue - (maintenanceCost + fuelCost)) / v.acquisitionCost) * 100 : 0;
    return [`"${v.name}"`, v.registrationNumber, revenue.toFixed(2), maintenanceCost.toFixed(2), fuelCost.toFixed(2), v.acquisitionCost.toFixed(2), roi.toFixed(2)].join(',');
  });
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="transitops-report.csv"');
  res.send([header, ...rows].join('\n'));
});
