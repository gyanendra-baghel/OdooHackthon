import { Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { asyncHandler, ApiError, str } from '../lib/http';
import { getPagination, paginated } from '../lib/pagination';
import { sendCsv } from '../lib/csv';
import { sendCompanyMail } from '../lib/mailer';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function companyId(req: Request) {
  const id = req.user?.companyId;
  if (!id) throw new ApiError(403, 'Company context required');
  return id;
}

function driverWhere(req: Request): Prisma.DriverWhereInput {
  const { status, search } = req.query;
  const term = str(search)?.trim();
  return {
    companyId: companyId(req),
    ...(status ? { status: str(status) as any } : {}),
    ...(term
      ? {
          OR: [
            { name: { contains: term, mode: 'insensitive' } },
            { licenseNumber: { contains: term, mode: 'insensitive' } },
          ],
        }
      : {}),
  };
}

export const listDrivers = asyncHandler(async (req: Request, res: Response) => {
  const pagination = getPagination(req);
  const where = driverWhere(req);
  const [drivers, total] = await prisma.$transaction([
    prisma.driver.findMany({ where, orderBy: { createdAt: 'desc' }, skip: pagination.skip, take: pagination.take }),
    prisma.driver.count({ where }),
  ]);
  res.json(paginated(drivers, total, pagination));
});

export const exportDriversCsv = asyncHandler(async (req: Request, res: Response) => {
  const drivers = await prisma.driver.findMany({ where: driverWhere(req), orderBy: { createdAt: 'desc' } });
  sendCsv(res, 'transitops-drivers.csv', [
    ['Name', 'License Number', 'Category', 'License Expiry', 'Contact Number', 'Safety Score', 'Status', 'Created At'],
    ...drivers.map((d) => [d.name, d.licenseNumber, d.licenseCategory, d.licenseExpiry, d.contactNumber, d.safetyScore, d.status, d.createdAt]),
  ]);
});

export const listAvailableDrivers = asyncHandler(async (req: Request, res: Response) => {
  const drivers = await prisma.driver.findMany({
    where: { companyId: companyId(req), status: 'AVAILABLE', licenseExpiry: { gte: new Date() } },
    orderBy: { name: 'asc' },
  });
  res.json(drivers);
});

export const getDriver = asyncHandler(async (req: Request, res: Response) => {
  const driver = await prisma.driver.findFirst({
    where: { id: str(req.params.id), companyId: companyId(req) },
    include: { trips: { orderBy: { createdAt: 'desc' }, take: 10, include: { vehicle: true } } },
  });
  if (!driver) throw new ApiError(404, 'Driver not found');
  res.json(driver);
});

export const createDriver = asyncHandler(async (req: Request, res: Response) => {
  const { name, licenseNumber, licenseCategory, licenseExpiry, contactNumber, safetyScore } = req.body;
  const existing = await prisma.driver.findUnique({ where: { licenseNumber } });
  if (existing) throw new ApiError(400, 'licenseNumber already exists');

  const driver = await prisma.driver.create({
    data: {
      companyId: companyId(req),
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

export const updateDriver = asyncHandler(async (req: Request, res: Response) => {
  const id = str(req.params.id);
  const cid = companyId(req);
  const { name, licenseNumber, licenseCategory, licenseExpiry, contactNumber, safetyScore, status } = req.body;

  const existingDriver = await prisma.driver.findFirst({ where: { id, companyId: cid } });
  if (!existingDriver) throw new ApiError(404, 'Driver not found');

  if (licenseNumber) {
    const clash = await prisma.driver.findFirst({ where: { licenseNumber, NOT: { id } } });
    if (clash) throw new ApiError(400, 'licenseNumber already exists');
  }

  const driver = await prisma.driver.update({
    where: { id },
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

// Send a license-expiry reminder email to an address supplied by the caller
// (the Fleet Manager types the recipient in a popup). Sent via the company's
// admin-configured SMTP.
export const sendLicenseReminder = asyncHandler(async (req: Request, res: Response) => {
  const cid = companyId(req);
  const email = str(req.body?.email)?.trim();
  if (!email || !EMAIL_RE.test(email)) throw new ApiError(400, 'A valid recipient email is required');

  const driver = await prisma.driver.findFirst({ where: { id: str(req.params.id), companyId: cid } });
  if (!driver) throw new ApiError(404, 'Driver not found');

  const expiry = driver.licenseExpiry;
  const days = Math.ceil((expiry.getTime() - Date.now()) / 86400000);
  const expiryStr = expiry.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const when = days < 0 ? `expired ${Math.abs(days)} day(s) ago` : days === 0 ? 'expires today' : `expires in ${days} day(s)`;

  const subject = `License renewal reminder — ${driver.name} (${when})`;
  const text =
    `Dear ${driver.name},\n\n` +
    `This is a reminder that your driving license ${driver.licenseNumber} ` +
    `(category ${driver.licenseCategory}) ${when}, on ${expiryStr}.\n\n` +
    `Please renew it at the earliest to avoid disruption to your assignments.\n\n` +
    `Regards,\nFleet Operations`;

  await sendCompanyMail(cid, { to: email, subject, text });
  res.json({ ok: true, to: email });
});
