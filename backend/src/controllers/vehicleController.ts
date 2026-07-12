import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler, ApiError, str } from '../lib/http';

// GET /api/vehicles  (filters: status, type, region)
export const listVehicles = asyncHandler(async (req: Request, res: Response) => {
  const { status, type, region } = req.query;
  const vehicles = await prisma.vehicle.findMany({
    where: {
      ...(status ? { status: str(status) as any } : {}),
      ...(type ? { type: str(type) } : {}),
      ...(region ? { region: str(region) } : {}),
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(vehicles);
});

// GET /api/vehicles/available  (dispatch-eligible: AVAILABLE only)
export const listAvailableVehicles = asyncHandler(async (_req: Request, res: Response) => {
  const vehicles = await prisma.vehicle.findMany({
    where: { status: 'AVAILABLE' },
    orderBy: { name: 'asc' },
  });
  res.json(vehicles);
});

// GET /api/vehicles/:id
export const getVehicle = asyncHandler(async (req: Request, res: Response) => {
  const vehicle = await prisma.vehicle.findUnique({
    where: { id: str(req.params.id) },
    include: {
      trips: { orderBy: { createdAt: 'desc' }, take: 10, include: { driver: true } },
      fuelLogs: { orderBy: { date: 'desc' }, take: 10 },
      maintenanceLogs: { orderBy: { createdAt: 'desc' }, take: 10 },
    },
  });
  if (!vehicle) throw new ApiError(404, 'Vehicle not found');
  res.json(vehicle);
});

// POST /api/vehicles
export const createVehicle = asyncHandler(async (req: Request, res: Response) => {
  const { registrationNumber, name, type, maxLoadCapacity, odometer, acquisitionCost, region } =
    req.body;

  // Rule 1: registrationNumber must be unique.
  const existing = await prisma.vehicle.findUnique({ where: { registrationNumber } });
  if (existing) throw new ApiError(400, 'registrationNumber already exists');

  const vehicle = await prisma.vehicle.create({
    data: {
      registrationNumber,
      name,
      type,
      maxLoadCapacity: Number(maxLoadCapacity),
      odometer: odometer != null ? Number(odometer) : 0,
      acquisitionCost: Number(acquisitionCost),
      region: region || null,
    },
  });
  res.status(201).json(vehicle);
});

// PUT /api/vehicles/:id
export const updateVehicle = asyncHandler(async (req: Request, res: Response) => {
  const { registrationNumber, name, type, maxLoadCapacity, odometer, acquisitionCost, region, status } =
    req.body;

  if (registrationNumber) {
    const clash = await prisma.vehicle.findFirst({
      where: { registrationNumber, NOT: { id: str(req.params.id) } },
    });
    if (clash) throw new ApiError(400, 'registrationNumber already exists');
  }

  const vehicle = await prisma.vehicle.update({
    where: { id: str(req.params.id) },
    data: {
      ...(registrationNumber != null ? { registrationNumber } : {}),
      ...(name != null ? { name } : {}),
      ...(type != null ? { type } : {}),
      ...(maxLoadCapacity != null ? { maxLoadCapacity: Number(maxLoadCapacity) } : {}),
      ...(odometer != null ? { odometer: Number(odometer) } : {}),
      ...(acquisitionCost != null ? { acquisitionCost: Number(acquisitionCost) } : {}),
      ...(region !== undefined ? { region: region || null } : {}),
      ...(status != null ? { status } : {}),
    },
  });
  res.json(vehicle);
});

// DELETE /api/vehicles/:id  -> soft delete = RETIRED
export const retireVehicle = asyncHandler(async (req: Request, res: Response) => {
  const vehicle = await prisma.vehicle.update({
    where: { id: str(req.params.id) },
    data: { status: 'RETIRED' },
  });
  res.json(vehicle);
});
