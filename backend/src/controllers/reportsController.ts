import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler } from '../lib/http';

// GET /api/reports/dashboard  -> north-star KPIs + fleet status split + recent trips
export const getDashboard = asyncHandler(async (_req: Request, res: Response) => {
  const [vehicles, drivers, activeTrips, inShop, recentTrips, tripsTotal, completedTotal] =
    await Promise.all([
      prisma.vehicle.findMany(),
      prisma.driver.findMany(),
      prisma.trip.count({ where: { status: 'DISPATCHED' } }),
      prisma.vehicle.count({ where: { status: 'IN_SHOP' } }),
      prisma.trip.findMany({
        include: { vehicle: true, driver: true },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      prisma.trip.count(),
      prisma.trip.count({ where: { status: 'COMPLETED' } }),
    ]);

  const fleetSize = vehicles.filter((v) => v.status !== 'RETIRED').length;
  const onTrip = vehicles.filter((v) => v.status === 'ON_TRIP').length;
  const available = vehicles.filter((v) => v.status === 'AVAILABLE').length;
  const utilization = fleetSize > 0 ? Math.round((onTrip / fleetSize) * 100) : 0;
  const driversOnDuty = drivers.filter((d) => d.status === 'AVAILABLE' || d.status === 'ON_TRIP').length;

  res.json({
    kpis: {
      activeTrips,
      fleetUtilization: utilization,
      vehiclesInMaintenance: inShop,
      driversOnDuty,
    },
    fleetStatus: { available, onTrip, inShop },
    totals: { vehicles: vehicles.length, drivers: drivers.length, trips: tripsTotal, completedTrips: completedTotal },
    recentTrips,
    updatedAt: new Date().toISOString(),
  });
});

// GET /api/reports/analytics  -> fuel efficiency, cost breakdown, utilization trend, ROI
export const getAnalytics = asyncHandler(async (_req: Request, res: Response) => {
  const vehicles = await prisma.vehicle.findMany({
    include: {
      fuelLogs: true,
      maintenanceLogs: true,
      trips: true,
    },
  });

  const perVehicle = vehicles.map((v) => {
    const fuelCost = v.fuelLogs.reduce((s, f) => s + f.cost, 0);
    const liters = v.fuelLogs.reduce((s, f) => s + f.liters, 0);
    const maintenanceCost = v.maintenanceLogs.reduce((s, m) => s + m.cost, 0);
    const completed = v.trips.filter((t) => t.status === 'COMPLETED');
    const distance = completed.reduce((s, t) => s + t.plannedDistance, 0);
    const revenue = completed.reduce((s, t) => s + t.revenue, 0);
    const efficiency = liters > 0 ? distance / liters : 0; // km per liter
    const roi =
      v.acquisitionCost > 0 ? ((revenue - (maintenanceCost + fuelCost)) / v.acquisitionCost) * 100 : 0;
    return {
      id: v.id,
      name: v.name,
      registrationNumber: v.registrationNumber,
      fuelCost,
      maintenanceCost,
      revenue,
      acquisitionCost: v.acquisitionCost,
      efficiency: Math.round(efficiency * 100) / 100,
      roi: Math.round(roi * 100) / 100,
      trips: completed.length,
    };
  });

  // Utilization trend by month (completed trips per month).
  const allTrips = await prisma.trip.findMany({ where: { status: 'COMPLETED' } });
  const byMonth: Record<string, number> = {};
  for (const t of allTrips) {
    const d = t.completedAt ?? t.createdAt;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    byMonth[key] = (byMonth[key] || 0) + 1;
  }
  const utilizationTrend = Object.entries(byMonth)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, trips]) => ({ month, trips }));

  res.json({
    fuelEfficiency: perVehicle.map((v) => ({ name: v.name, efficiency: v.efficiency })),
    costBreakdown: perVehicle.map((v) => ({ name: v.name, fuel: v.fuelCost, maintenance: v.maintenanceCost })),
    utilizationTrend,
    roi: perVehicle,
  });
});

// GET /api/reports/export/csv  -> ROI table as CSV
export const exportCsv = asyncHandler(async (_req: Request, res: Response) => {
  const vehicles = await prisma.vehicle.findMany({
    include: { fuelLogs: true, maintenanceLogs: true, trips: true },
  });

  const header = 'Vehicle,Registration,Revenue,MaintenanceCost,FuelCost,AcquisitionCost,ROI%';
  const rows = vehicles.map((v) => {
    const fuelCost = v.fuelLogs.reduce((s, f) => s + f.cost, 0);
    const maintenanceCost = v.maintenanceLogs.reduce((s, m) => s + m.cost, 0);
    const revenue = v.trips.filter((t) => t.status === 'COMPLETED').reduce((s, t) => s + t.revenue, 0);
    const roi =
      v.acquisitionCost > 0 ? ((revenue - (maintenanceCost + fuelCost)) / v.acquisitionCost) * 100 : 0;
    return [
      `"${v.name}"`,
      v.registrationNumber,
      revenue.toFixed(2),
      maintenanceCost.toFixed(2),
      fuelCost.toFixed(2),
      v.acquisitionCost.toFixed(2),
      roi.toFixed(2),
    ].join(',');
  });

  const csv = [header, ...rows].join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="transitops-report.csv"');
  res.send(csv);
});
