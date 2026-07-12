import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler, ApiError, str } from '../lib/http';

// GET /api/drivers  (filter: status)
export const listDrivers = asyncHandler(async (req: Request, res: Response) => {
  const { status } = req.query;
  const drivers = await prisma.driver.findMany({
    where: { ...(status ? { status: str(status) as any } : {}) },
    orderBy: { createdAt: 'desc' },
  });
  res.json(drivers);
});

// GET /api/drivers/available
// Dispatch-eligible: status AVAILABLE, not SUSPENDED, not ON_TRIP, license not expired.
export const listAvailableDrivers = asyncHandler(async (_req: Request, res: Response) => {
  const drivers = await prisma.driver.findMany({
    where: {
      status: 'AVAILABLE',
      licenseExpiry: { gte: new Date() },
    },
    orderBy: { name: 'asc' },
  });
  res.json(drivers);
});

// GET /api/drivers/:id
export const getDriver = asyncHandler(async (req: Request, res: Response) => {
  const driver = await prisma.driver.findUnique({
    where: { id: str(req.params.id) },
    include: { trips: { orderBy: { createdAt: 'desc' }, take: 10, include: { vehicle: true } } },
  });
  if (!driver) throw new ApiError(404, 'Driver not found');
  res.json(driver);
});

// POST /api/drivers
export const createDriver = asyncHandler(async (req: Request, res: Response) => {
  const { name, licenseNumber, licenseCategory, licenseExpiry, contactNumber, safetyScore } =
    req.body;

  const existing = await prisma.driver.findUnique({ where: { licenseNumber } });
  if (existing) throw new ApiError(400, 'licenseNumber already exists');

  const driver = await prisma.driver.create({
    data: {
      name,
      licenseNumber,
      licenseCategory,
      licenseExpiry: new Date(licenseExpiry),
      contactNumber,
      ...(safetyScore != null ? { safetyScore: Number(safetyScore) } : {}),
    },
  });
  res.status(201).json(driver);
});

// PUT /api/drivers/:id  (also used to Suspend / Mark Off Duty via status)
export const updateDriver = asyncHandler(async (req: Request, res: Response) => {
  const { name, licenseNumber, licenseCategory, licenseExpiry, contactNumber, safetyScore, status } =
    req.body;

  if (licenseNumber) {
    const clash = await prisma.driver.findFirst({
      where: { licenseNumber, NOT: { id: str(req.params.id) } },
    });
    if (clash) throw new ApiError(400, 'licenseNumber already exists');
  }

  const driver = await prisma.driver.update({
    where: { id: str(req.params.id) },
    data: {
      ...(name != null ? { name } : {}),
      ...(licenseNumber != null ? { licenseNumber } : {}),
      ...(licenseCategory != null ? { licenseCategory } : {}),
      ...(licenseExpiry != null ? { licenseExpiry: new Date(licenseExpiry) } : {}),
      ...(contactNumber != null ? { contactNumber } : {}),
      ...(safetyScore != null ? { safetyScore: Number(safetyScore) } : {}),
      ...(status != null ? { status } : {}),
    },
  });
  res.json(driver);
});
