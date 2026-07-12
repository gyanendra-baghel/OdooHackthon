import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler, ApiError, str } from '../lib/http';

// GET /api/trips  (filter: status)
export const listTrips = asyncHandler(async (req: Request, res: Response) => {
  const { status } = req.query;
  const trips = await prisma.trip.findMany({
    where: { ...(status ? { status: str(status) as any } : {}) },
    include: { vehicle: true, driver: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(trips);
});

// GET /api/trips/:id
export const getTrip = asyncHandler(async (req: Request, res: Response) => {
  const trip = await prisma.trip.findUnique({
    where: { id: str(req.params.id) },
    include: { vehicle: true, driver: true },
  });
  if (!trip) throw new ApiError(404, 'Trip not found');
  res.json(trip);
});

// POST /api/trips  -> status DRAFT.  Validates eligibility + capacity up front.
export const createTrip = asyncHandler(async (req: Request, res: Response) => {
  const { source, destination, vehicleId, driverId, cargoWeight, plannedDistance, revenue } =
    req.body;

  const vehicle = await prisma.vehicle.findUnique({ where: { id: vehicleId } });
  if (!vehicle) throw new ApiError(400, 'Vehicle not found');
  const driver = await prisma.driver.findUnique({ where: { id: driverId } });
  if (!driver) throw new ApiError(400, 'Driver not found');

  // Rule 2: RETIRED / IN_SHOP vehicles cannot be dispatched.
  if (vehicle.status === 'RETIRED' || vehicle.status === 'IN_SHOP') {
    throw new ApiError(400, `Vehicle is ${vehicle.status} and cannot be assigned`);
  }
  // Rule 5: vehicle already ON_TRIP.
  if (vehicle.status === 'ON_TRIP') throw new ApiError(400, 'Vehicle already on a trip');

  // Rule 3: SUSPENDED or expired license.
  if (driver.status === 'SUSPENDED') throw new ApiError(400, 'Driver is suspended');
  if (driver.licenseExpiry < new Date()) throw new ApiError(400, 'Driver license expired');
  // Rule 4: driver already ON_TRIP.
  if (driver.status === 'ON_TRIP') throw new ApiError(400, 'Driver already on a trip');

  // Rule 6: cargoWeight must not exceed vehicle maxLoadCapacity.
  if (Number(cargoWeight) > vehicle.maxLoadCapacity) {
    throw new ApiError(400, 'cargoWeight exceeds vehicle maxLoadCapacity');
  }

  const trip = await prisma.trip.create({
    data: {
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

// PUT /api/trips/:id/dispatch  DRAFT -> DISPATCHED (Rule 7, atomic)
export const dispatchTrip = asyncHandler(async (req: Request, res: Response) => {
  const trip = await prisma.trip.findUnique({
    where: { id: str(req.params.id) },
    include: { vehicle: true, driver: true },
  });
  if (!trip) throw new ApiError(404, 'Trip not found');
  if (trip.status !== 'DRAFT') throw new ApiError(400, 'Only DRAFT trips can be dispatched');

  // Re-validate at dispatch time (state may have changed since creation).
  const { vehicle, driver } = trip;
  if (vehicle.status !== 'AVAILABLE') throw new ApiError(400, `Vehicle is ${vehicle.status}`);
  if (driver.status !== 'AVAILABLE') throw new ApiError(400, `Driver is ${driver.status}`);
  if (driver.licenseExpiry < new Date()) throw new ApiError(400, 'Driver license expired');
  if (trip.cargoWeight > vehicle.maxLoadCapacity) {
    throw new ApiError(400, 'cargoWeight exceeds vehicle maxLoadCapacity');
  }

  const [updated] = await prisma.$transaction([
    prisma.trip.update({ where: { id: trip.id }, data: { status: 'DISPATCHED' }, include: { vehicle: true, driver: true } }),
    prisma.vehicle.update({ where: { id: vehicle.id }, data: { status: 'ON_TRIP' } }),
    prisma.driver.update({ where: { id: driver.id }, data: { status: 'ON_TRIP' } }),
  ]);
  res.json(updated);
});

// PUT /api/trips/:id/complete  DISPATCHED -> COMPLETED (Rule 8, atomic)
export const completeTrip = asyncHandler(async (req: Request, res: Response) => {
  const { finalOdometer, fuelConsumed, revenue } = req.body;
  const trip = await prisma.trip.findUnique({
    where: { id: str(req.params.id) },
    include: { vehicle: true },
  });
  if (!trip) throw new ApiError(404, 'Trip not found');
  if (trip.status !== 'DISPATCHED') throw new ApiError(400, 'Only DISPATCHED trips can be completed');

  const ops: any[] = [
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
    prisma.vehicle.update({
      where: { id: trip.vehicleId },
      data: {
        status: 'AVAILABLE',
        ...(finalOdometer != null ? { odometer: Number(finalOdometer) } : {}),
      },
    }),
    prisma.driver.update({ where: { id: trip.driverId }, data: { status: 'AVAILABLE' } }),
  ];
  const [updated] = await prisma.$transaction(ops);
  res.json(updated);
});

// PUT /api/trips/:id/cancel  DISPATCHED -> CANCELLED (Rule 9, atomic)
export const cancelTrip = asyncHandler(async (req: Request, res: Response) => {
  const trip = await prisma.trip.findUnique({ where: { id: str(req.params.id) } });
  if (!trip) throw new ApiError(404, 'Trip not found');

  if (trip.status === 'DRAFT') {
    const updated = await prisma.trip.update({
      where: { id: trip.id },
      data: { status: 'CANCELLED' },
      include: { vehicle: true, driver: true },
    });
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
