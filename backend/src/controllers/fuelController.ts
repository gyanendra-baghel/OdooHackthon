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

export const listFuel = asyncHandler(async (req: Request, res: Response) => {
  const { vehicleId } = req.query;
  const pagination = getPagination(req);
  const where = { companyId: companyId(req), ...(vehicleId ? { vehicleId: str(vehicleId) } : {}) };
  const [logs, total] = await prisma.$transaction([
    prisma.fuelLog.findMany({ where, include: { vehicle: true }, orderBy: { date: 'desc' }, skip: pagination.skip, take: pagination.take }),
    prisma.fuelLog.count({ where }),
  ]);
  res.json(paginated(logs, total, pagination));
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
  const pagination = getPagination(req);
  const where = { companyId: companyId(req), ...(vehicleId ? { vehicleId: str(vehicleId) } : {}), ...(type ? { type: str(type) as any } : {}) };
  const [expenses, total] = await prisma.$transaction([
    prisma.expense.findMany({ where, include: { vehicle: true }, orderBy: { date: 'desc' }, skip: pagination.skip, take: pagination.take }),
    prisma.expense.count({ where }),
  ]);
  res.json(paginated(expenses, total, pagination));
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

export const exportFuelCsv = asyncHandler(async (req: Request, res: Response) => {
  const { vehicleId } = req.query;
  const where = { companyId: companyId(req), ...(vehicleId ? { vehicleId: str(vehicleId) } : {}) };
  const logs = await prisma.fuelLog.findMany({ where, include: { vehicle: true }, orderBy: { date: 'desc' } });
  sendCsv(res, 'transitops-fuel.csv', [
    ['Vehicle', 'Liters', 'Cost', 'Date'],
    ...logs.map((f) => [f.vehicle.name, f.liters, f.cost, f.date]),
  ]);
});

export const exportExpensesCsv = asyncHandler(async (req: Request, res: Response) => {
  const { vehicleId, type } = req.query;
  const where = { companyId: companyId(req), ...(vehicleId ? { vehicleId: str(vehicleId) } : {}), ...(type ? { type: str(type) as any } : {}) };
  const expenses = await prisma.expense.findMany({ where, include: { vehicle: true }, orderBy: { date: 'desc' } });
  sendCsv(res, 'transitops-expenses.csv', [
    ['Vehicle', 'Type', 'Amount', 'Description', 'Date'],
    ...expenses.map((e) => [e.vehicle.name, e.type, e.amount, e.description, e.date]),
  ]);
});
