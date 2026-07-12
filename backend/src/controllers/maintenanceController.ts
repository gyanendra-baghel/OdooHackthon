import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler, ApiError, str } from '../lib/http';

// GET /api/maintenance
export const listMaintenance = asyncHandler(async (req: Request, res: Response) => {
  const { status, vehicleId } = req.query;
  const logs = await prisma.maintenanceLog.findMany({
    where: {
      ...(status ? { status: str(status) as any } : {}),
      ...(vehicleId ? { vehicleId: str(vehicleId) } : {}),
    },
    include: { vehicle: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(logs);
});

// POST /api/maintenance  -> Rule 10: creating a log sets vehicle IN_SHOP (atomic).
export const createMaintenance = asyncHandler(async (req: Request, res: Response) => {
  const { vehicleId, type, description, cost } = req.body;

  const vehicle = await prisma.vehicle.findUnique({ where: { id: vehicleId } });
  if (!vehicle) throw new ApiError(400, 'Vehicle not found');
  if (vehicle.status === 'RETIRED') throw new ApiError(400, 'Vehicle is retired');

  const [log] = await prisma.$transaction([
    prisma.maintenanceLog.create({
      data: {
        vehicleId,
        type,
        description: description || null,
        ...(cost != null ? { cost: Number(cost) } : {}),
      },
      include: { vehicle: true },
    }),
    prisma.vehicle.update({ where: { id: vehicleId }, data: { status: 'IN_SHOP' } }),
  ]);
  res.status(201).json(log);
});

// PUT /api/maintenance/:id/close  -> Rule 11: restore vehicle AVAILABLE unless RETIRED (atomic).
export const closeMaintenance = asyncHandler(async (req: Request, res: Response) => {
  const log = await prisma.maintenanceLog.findUnique({
    where: { id: str(req.params.id) },
    include: { vehicle: true },
  });
  if (!log) throw new ApiError(404, 'Maintenance log not found');
  if (log.status === 'CLOSED') throw new ApiError(400, 'Maintenance log already closed');

  const ops: any[] = [
    prisma.maintenanceLog.update({
      where: { id: log.id },
      data: { status: 'CLOSED', closedAt: new Date() },
      include: { vehicle: true },
    }),
  ];
  // Restore only if vehicle is not RETIRED.
  if (log.vehicle.status !== 'RETIRED') {
    ops.push(prisma.vehicle.update({ where: { id: log.vehicleId }, data: { status: 'AVAILABLE' } }));
  }
  const [updated] = await prisma.$transaction(ops);
  res.json(updated);
});
