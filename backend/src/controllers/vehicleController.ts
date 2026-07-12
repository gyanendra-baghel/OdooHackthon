import { Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { asyncHandler, ApiError, str } from '../lib/http';
import { getPagination, paginated } from '../lib/pagination';
import { deleteCloudinaryAssets, uploadVehicleDocuments } from '../lib/cloudinary';
import { sendCsv } from '../lib/csv';

function companyId(req: Request) {
  const id = req.user?.companyId;
  if (!id) throw new ApiError(403, 'Company context required');
  return id;
}

function vehicleWhere(req: Request): Prisma.VehicleWhereInput {
  const { status, type, region, search } = req.query;
  const term = str(search)?.trim();
  return {
    companyId: companyId(req),
    ...(status ? { status: str(status) as any } : {}),
    ...(type ? { type: str(type) } : {}),
    ...(region ? { region: str(region) } : {}),
    ...(term
      ? {
          OR: [
            { registrationNumber: { contains: term, mode: 'insensitive' } },
            { name: { contains: term, mode: 'insensitive' } },
            { type: { contains: term, mode: 'insensitive' } },
          ],
        }
      : {}),
  };
}

export const listVehicles = asyncHandler(async (req: Request, res: Response) => {
  const pagination = getPagination(req);
  const where = vehicleWhere(req);
  const [vehicles, total] = await prisma.$transaction([
    prisma.vehicle.findMany({ where, orderBy: { createdAt: 'desc' }, skip: pagination.skip, take: pagination.take }),
    prisma.vehicle.count({ where }),
  ]);
  res.json(paginated(vehicles, total, pagination));
});

export const exportVehiclesCsv = asyncHandler(async (req: Request, res: Response) => {
  const vehicles = await prisma.vehicle.findMany({ where: vehicleWhere(req), orderBy: { createdAt: 'desc' } });
  sendCsv(res, 'transitops-vehicles.csv', [
    ['Registration Number', 'Name', 'Type', 'Capacity', 'Odometer', 'Status', 'Region', 'Acquisition Cost', 'Created At'],
    ...vehicles.map((v) => [v.registrationNumber, v.name, v.type, v.maxLoadCapacity, v.odometer, v.status, v.region, v.acquisitionCost, v.createdAt]),
  ]);
});

export const listVehicleLookup = asyncHandler(async (req: Request, res: Response) => {
  const vehicles = await prisma.vehicle.findMany({
    where: { companyId: companyId(req), NOT: { status: 'RETIRED' } },
    orderBy: { name: 'asc' },
  });
  res.json(vehicles);
});

export const listAvailableVehicles = asyncHandler(async (req: Request, res: Response) => {
  const vehicles = await prisma.vehicle.findMany({
    where: { companyId: companyId(req), status: 'AVAILABLE' },
    orderBy: { name: 'asc' },
  });
  res.json(vehicles);
});

export const getVehicle = asyncHandler(async (req: Request, res: Response) => {
  const vehicle = await prisma.vehicle.findFirst({
    where: { id: str(req.params.id), companyId: companyId(req) },
    include: {
      documents: { orderBy: { createdAt: 'desc' } },
      trips: { orderBy: { createdAt: 'desc' }, take: 10, include: { driver: true } },
      fuelLogs: { orderBy: { date: 'desc' }, take: 10 },
      maintenanceLogs: { orderBy: { createdAt: 'desc' }, take: 10 },
    },
  });
  if (!vehicle) throw new ApiError(404, 'Vehicle not found');
  res.json(vehicle);
});

export const createVehicle = asyncHandler(async (req: Request, res: Response) => {
  const { registrationNumber, name, type, maxLoadCapacity, odometer, acquisitionCost, region } = req.body;
  const cid = companyId(req);
  const existing = await prisma.vehicle.findUnique({ where: { registrationNumber } });
  if (existing) throw new ApiError(400, 'registrationNumber already exists');

  const files = Array.isArray(req.files) ? req.files : [];
  const uploadedDocuments = files.length > 0 ? await uploadVehicleDocuments(files, cid, registrationNumber) : [];

  try {
    const vehicle = await prisma.vehicle.create({
      data: {
        companyId: cid,
        registrationNumber,
        name,
        type,
        maxLoadCapacity: Number(maxLoadCapacity),
        odometer: odometer != null ? Number(odometer) : 0,
        acquisitionCost: Number(acquisitionCost),
        region: region || null,
        ...(uploadedDocuments.length > 0
          ? {
              documents: {
                create: uploadedDocuments.map((doc) => ({
                  companyId: cid,
                  originalName: doc.originalName,
                  mimeType: doc.mimeType,
                  bytes: doc.bytes,
                  cloudinaryPublicId: doc.cloudinaryPublicId,
                  cloudinarySecureUrl: doc.cloudinarySecureUrl,
                  cloudinaryResourceType: doc.cloudinaryResourceType,
                })),
              },
            }
          : {}),
      },
      include: { documents: true },
    });
    res.status(201).json(vehicle);
  } catch (error) {
    await deleteCloudinaryAssets(uploadedDocuments);
    throw error;
  }
});

export const updateVehicle = asyncHandler(async (req: Request, res: Response) => {
  const id = str(req.params.id);
  const cid = companyId(req);
  const { registrationNumber, name, type, maxLoadCapacity, odometer, acquisitionCost, region, status } = req.body;

  const existingVehicle = await prisma.vehicle.findFirst({ where: { id, companyId: cid } });
  if (!existingVehicle) throw new ApiError(404, 'Vehicle not found');

  if (registrationNumber) {
    const clash = await prisma.vehicle.findFirst({ where: { registrationNumber, NOT: { id } } });
    if (clash) throw new ApiError(400, 'registrationNumber already exists');
  }

  const vehicle = await prisma.vehicle.update({
    where: { id },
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

export const retireVehicle = asyncHandler(async (req: Request, res: Response) => {
  const id = str(req.params.id);
  const existingVehicle = await prisma.vehicle.findFirst({ where: { id, companyId: companyId(req) } });
  if (!existingVehicle) throw new ApiError(404, 'Vehicle not found');
  const vehicle = await prisma.vehicle.update({ where: { id }, data: { status: 'RETIRED' } });
  res.json(vehicle);
});
