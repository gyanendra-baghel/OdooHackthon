import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler, ApiError, str } from '../lib/http';
import { getPagination, paginated } from '../lib/pagination';
import { sendCsv } from '../lib/csv';

function companyId(req: Request) {
  const id = req.user?.companyId;
  if (!id) throw new ApiError(403, 'Company context required');
  return id;
}

export const listTrips = asyncHandler(async (req: Request, res: Response) => {
  const { status } = req.query;
  const pagination = getPagination(req);
  const where = { companyId: companyId(req), ...(status ? { status: str(status) as any } : {}) };
  const [trips, total] = await prisma.$transaction([
    prisma.trip.findMany({ where, include: { vehicle: true, driver: true }, orderBy: { createdAt: 'desc' }, skip: pagination.skip, take: pagination.take }),
    prisma.trip.count({ where }),
  ]);
  res.json(paginated(trips, total, pagination));
});

export const getTrip = asyncHandler(async (req: Request, res: Response) => {
  const trip = await prisma.trip.findFirst({
    where: { id: str(req.params.id), companyId: companyId(req) },
    include: { vehicle: true, driver: true },
  });
  if (!trip) throw new ApiError(404, 'Trip not found');
  res.json(trip);
});

export const createTrip = asyncHandler(async (req: Request, res: Response) => {
  const cid = companyId(req);
  const { source, destination, vehicleId, driverId, cargoWeight, plannedDistance, revenue } = req.body;

  const vehicle = await prisma.vehicle.findFirst({ where: { id: vehicleId, companyId: cid } });
  if (!vehicle) throw new ApiError(400, 'Vehicle not found');
  const driver = await prisma.driver.findFirst({ where: { id: driverId, companyId: cid } });
  if (!driver) throw new ApiError(400, 'Driver not found');

  if (vehicle.status === 'RETIRED' || vehicle.status === 'IN_SHOP') {
    throw new ApiError(400, `Vehicle is ${vehicle.status} and cannot be assigned`);
  }
  if (vehicle.status === 'ON_TRIP') throw new ApiError(400, 'Vehicle already on a trip');
  if (driver.status === 'SUSPENDED') throw new ApiError(400, 'Driver is suspended');
  if (driver.licenseExpiry < new Date()) throw new ApiError(400, 'Driver license expired');
  if (driver.status === 'ON_TRIP') throw new ApiError(400, 'Driver already on a trip');
  if (Number(cargoWeight) > vehicle.maxLoadCapacity) {
    throw new ApiError(400, 'cargoWeight exceeds vehicle maxLoadCapacity');
  }

  const trip = await prisma.trip.create({
    data: {
      companyId: cid,
      source,
      destination,
      vehicleId,
      driverId,
      cargoWeight: Number(cargoWeight),
      plannedDistance: Number(plannedDistance),
      ...(revenue != null ? { revenue: Number(revenue) } : {}),
    },
    include: { vehicle: true, driver: true },
  });
  res.status(201).json(trip);
});

export const dispatchTrip = asyncHandler(async (req: Request, res: Response) => {
  const trip = await prisma.trip.findFirst({
    where: { id: str(req.params.id), companyId: companyId(req) },
    include: { vehicle: true, driver: true },
  });
  if (!trip) throw new ApiError(404, 'Trip not found');
  if (trip.status !== 'DRAFT') throw new ApiError(400, 'Only DRAFT trips can be dispatched');

  const { vehicle, driver } = trip;
  if (vehicle.status !== 'AVAILABLE') throw new ApiError(400, `Vehicle is ${vehicle.status}`);
  if (driver.status !== 'AVAILABLE') throw new ApiError(400, `Driver is ${driver.status}`);
  if (driver.licenseExpiry < new Date()) throw new ApiError(400, 'Driver license expired');
  if (trip.cargoWeight > vehicle.maxLoadCapacity) throw new ApiError(400, 'cargoWeight exceeds vehicle maxLoadCapacity');

  const [updated] = await prisma.$transaction([
    prisma.trip.update({ where: { id: trip.id }, data: { status: 'DISPATCHED' }, include: { vehicle: true, driver: true } }),
    prisma.vehicle.update({ where: { id: vehicle.id }, data: { status: 'ON_TRIP' } }),
    prisma.driver.update({ where: { id: driver.id }, data: { status: 'ON_TRIP' } }),
  ]);
  res.json(updated);
});

export const completeTrip = asyncHandler(async (req: Request, res: Response) => {
  const { finalOdometer, fuelConsumed, revenue } = req.body;
  const trip = await prisma.trip.findFirst({
    where: { id: str(req.params.id), companyId: companyId(req) },
    include: { vehicle: true },
  });
  if (!trip) throw new ApiError(404, 'Trip not found');
  if (trip.status !== 'DISPATCHED') throw new ApiError(400, 'Only DISPATCHED trips can be completed');

  const [updated] = await prisma.$transaction([
    prisma.trip.update({
      where: { id: trip.id },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
        ...(finalOdometer != null ? { finalOdometer: Number(finalOdometer) } : {}),
        ...(fuelConsumed != null ? { fuelConsumed: Number(fuelConsumed) } : {}),
        ...(revenue != null ? { revenue: Number(revenue) } : {}),
      },
      include: { vehicle: true, driver: true },
    }),
    prisma.vehicle.update({ where: { id: trip.vehicleId }, data: { status: 'AVAILABLE', ...(finalOdometer != null ? { odometer: Number(finalOdometer) } : {}) } }),
    prisma.driver.update({ where: { id: trip.driverId }, data: { status: 'AVAILABLE' } }),
  ]);
  res.json(updated);
});

export const cancelTrip = asyncHandler(async (req: Request, res: Response) => {
  const trip = await prisma.trip.findFirst({ where: { id: str(req.params.id), companyId: companyId(req) } });
  if (!trip) throw new ApiError(404, 'Trip not found');

  if (trip.status === 'DRAFT') {
    const updated = await prisma.trip.update({ where: { id: trip.id }, data: { status: 'CANCELLED' }, include: { vehicle: true, driver: true } });
    return res.json(updated);
  }
  if (trip.status !== 'DISPATCHED') throw new ApiError(400, 'Only DRAFT or DISPATCHED trips can be cancelled');

  const [updated] = await prisma.$transaction([
    prisma.trip.update({ where: { id: trip.id }, data: { status: 'CANCELLED' }, include: { vehicle: true, driver: true } }),
    prisma.vehicle.update({ where: { id: trip.vehicleId }, data: { status: 'AVAILABLE' } }),
    prisma.driver.update({ where: { id: trip.driverId }, data: { status: 'AVAILABLE' } }),
  ]);
  res.json(updated);
});

export const exportTripsCsv = asyncHandler(async (req: Request, res: Response) => {
  const { status } = req.query;
  const where = { companyId: companyId(req), ...(status ? { status: str(status) as any } : {}) };
  const trips = await prisma.trip.findMany({ where, include: { vehicle: true, driver: true }, orderBy: { createdAt: 'desc' } });
  sendCsv(res, 'transitops-trips.csv', [
    ['Source', 'Destination', 'Driver', 'Vehicle', 'Cargo Weight', 'Planned Distance', 'Revenue', 'Status', 'Created At', 'Completed At'],
    ...trips.map((t) => [t.source, t.destination, t.driver.name, t.vehicle.name, t.cargoWeight, t.plannedDistance, t.revenue, t.status, t.createdAt, t.completedAt]),
  ]);
});
