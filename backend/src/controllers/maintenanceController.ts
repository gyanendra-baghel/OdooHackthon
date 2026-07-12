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

export const listMaintenance = asyncHandler(async (req: Request, res: Response) => {
  const { status, vehicleId } = req.query;
  const pagination = getPagination(req);
  const where = {
    companyId: companyId(req),
    ...(status ? { status: str(status) as any } : {}),
    ...(vehicleId ? { vehicleId: str(vehicleId) } : {}),
  };
  const [logs, total] = await prisma.$transaction([
    prisma.maintenanceLog.findMany({ where, include: { vehicle: true }, orderBy: { createdAt: 'desc' }, skip: pagination.skip, take: pagination.take }),
    prisma.maintenanceLog.count({ where }),
  ]);
  res.json(paginated(logs, total, pagination));
});

export const createMaintenance = asyncHandler(async (req: Request, res: Response) => {
  const cid = companyId(req);
  const { vehicleId, type, description, cost } = req.body;
  const vehicle = await prisma.vehicle.findFirst({ where: { id: vehicleId, companyId: cid } });
  if (!vehicle) throw new ApiError(400, 'Vehicle not found');
  if (vehicle.status === 'RETIRED') throw new ApiError(400, 'Vehicle is retired');

  const [log] = await prisma.$transaction([
    prisma.maintenanceLog.create({
      data: { companyId: cid, vehicleId, type, description: description || null, ...(cost != null ? { cost: Number(cost) } : {}) },
      include: { vehicle: true },
    }),
    prisma.vehicle.update({ where: { id: vehicleId }, data: { status: 'IN_SHOP' } }),
  ]);
  res.status(201).json(log);
});

export const closeMaintenance = asyncHandler(async (req: Request, res: Response) => {
  const log = await prisma.maintenanceLog.findFirst({
    where: { id: str(req.params.id), companyId: companyId(req) },
    include: { vehicle: true },
  });
  if (!log) throw new ApiError(404, 'Maintenance log not found');
  if (log.status === 'CLOSED') throw new ApiError(400, 'Maintenance log already closed');

  const ops: any[] = [
    prisma.maintenanceLog.update({ where: { id: log.id }, data: { status: 'CLOSED', closedAt: new Date() }, include: { vehicle: true } }),
  ];
  if (log.vehicle.status !== 'RETIRED') {
    ops.push(prisma.vehicle.update({ where: { id: log.vehicleId }, data: { status: 'AVAILABLE' } }));
  }
  const [updated] = await prisma.$transaction(ops);
  res.json(updated);
});

export const exportMaintenanceCsv = asyncHandler(async (req: Request, res: Response) => {
  const { status, vehicleId } = req.query;
  const where = {
    companyId: companyId(req),
    ...(status ? { status: str(status) as any } : {}),
    ...(vehicleId ? { vehicleId: str(vehicleId) } : {}),
  };
  const logs = await prisma.maintenanceLog.findMany({ where, include: { vehicle: true }, orderBy: { createdAt: 'desc' } });
  sendCsv(res, 'transitops-maintenance.csv', [
    ['Vehicle', 'Type', 'Description', 'Cost', 'Status', 'Created At', 'Closed At'],
    ...logs.map((m) => [m.vehicle.name, m.type, m.description, m.cost, m.status, m.createdAt, m.closedAt]),
  ]);
});
