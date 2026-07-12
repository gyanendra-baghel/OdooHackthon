import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler, ApiError, str } from '../lib/http';

function companyId(req: Request) {
  const id = req.user?.companyId;
  if (!id) throw new ApiError(403, 'Company context required');
  return id;
}

export const listFuel = asyncHandler(async (req: Request, res: Response) => {
  const { vehicleId } = req.query;
  const logs = await prisma.fuelLog.findMany({
    where: { companyId: companyId(req), ...(vehicleId ? { vehicleId: str(vehicleId) } : {}) },
    include: { vehicle: true },
    orderBy: { date: 'desc' },
  });
  res.json(logs);
});

export const createFuel = asyncHandler(async (req: Request, res: Response) => {
  const cid = companyId(req);
  const { vehicleId, liters, cost, date } = req.body;
  const vehicle = await prisma.vehicle.findFirst({ where: { id: vehicleId, companyId: cid } });
  if (!vehicle) throw new ApiError(400, 'Vehicle not found');

  const log = await prisma.fuelLog.create({
    data: { companyId: cid, vehicleId, liters: Number(liters), cost: Number(cost), date: date ? new Date(date) : new Date() },
    include: { vehicle: true },
  });
  res.status(201).json(log);
});

export const listExpenses = asyncHandler(async (req: Request, res: Response) => {
  const { vehicleId, type } = req.query;
  const expenses = await prisma.expense.findMany({
    where: { companyId: companyId(req), ...(vehicleId ? { vehicleId: str(vehicleId) } : {}), ...(type ? { type: str(type) as any } : {}) },
    include: { vehicle: true },
    orderBy: { date: 'desc' },
  });
  res.json(expenses);
});

export const createExpense = asyncHandler(async (req: Request, res: Response) => {
  const cid = companyId(req);
  const { vehicleId, type, amount, description, date } = req.body;
  const vehicle = await prisma.vehicle.findFirst({ where: { id: vehicleId, companyId: cid } });
  if (!vehicle) throw new ApiError(400, 'Vehicle not found');

  const expense = await prisma.expense.create({
    data: { companyId: cid, vehicleId, type, amount: Number(amount), description: description || null, date: date ? new Date(date) : new Date() },
    include: { vehicle: true },
  });
  res.status(201).json(expense);
});
