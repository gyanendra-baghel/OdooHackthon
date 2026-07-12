import { prisma } from '../src/lib/prisma';
import { auth } from '../src/auth';
import { createDefaultRoles } from '../src/lib/companyBootstrap';

const PASSWORD = 'Password123!';

function daysFromNow(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
}

async function signupUser(email: string, name: string) {
  const lower = email.toLowerCase();
  await auth.api.signUpEmail({ body: { email: lower, password: PASSWORD, name } });
  const user = await prisma.user.findUnique({ where: { email: lower } });
  if (!user) throw new Error(`Failed to create ${email}`);
  return user;
}

async function main() {
  console.log('Seeding TransitOps...');

  await prisma.expense.deleteMany();
  await prisma.fuelLog.deleteMany();
  await prisma.maintenanceLog.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.driver.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.companySettings.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();
  await prisma.company.deleteMany();

  const superAdmin = await signupUser('super@transitops.dev', 'Super Admin');
  await prisma.user.update({ where: { id: superAdmin.id }, data: { platformRole: 'SUPER_ADMIN' } });

  const company = await prisma.company.create({
    data: {
      name: 'TransitOps Demo',
      email: 'admin@transitops.dev',
      settings: { create: { name: 'TransitOps Demo', email: 'admin@transitops.dev' } },
    },
  });
  const roles = await createDefaultRoles(prisma, company.id);
  await prisma.user.update({ where: { id: superAdmin.id }, data: { companyId: company.id, roleId: roles.Admin.id } });

  const users = [
    { email: 'admin@transitops.dev', name: 'Company Admin', platformRole: 'ADMIN' as const, role: 'Admin' },
    { email: 'manager@transitops.dev', name: 'Fleet Manager', platformRole: 'USER' as const, role: 'Fleet Manager' },
    { email: 'dispatcher@transitops.dev', name: 'Dispatcher', platformRole: 'USER' as const, role: 'Dispatcher' },
    { email: 'safety@transitops.dev', name: 'Safety Officer', platformRole: 'USER' as const, role: 'Safety Officer' },
    { email: 'finance@transitops.dev', name: 'Financial Analyst', platformRole: 'USER' as const, role: 'Financial Analyst' },
  ];
  for (const u of users) {
    const user = await signupUser(u.email, u.name);
    await prisma.user.update({ where: { id: user.id }, data: { companyId: company.id, roleId: roles[u.role].id, platformRole: u.platformRole } });
    console.log(`  user ${u.email} (${u.role})`);
  }

  const vehicles = await Promise.all([
    prisma.vehicle.create({ data: { companyId: company.id, registrationNumber: 'MH12AB1001', name: 'Tata Prima 01', type: 'Truck', maxLoadCapacity: 25000, odometer: 84000, acquisitionCost: 3500000, region: 'West', status: 'AVAILABLE' } }),
    prisma.vehicle.create({ data: { companyId: company.id, registrationNumber: 'MH12AB1002', name: 'Ashok Leyland 02', type: 'Truck', maxLoadCapacity: 18000, odometer: 120000, acquisitionCost: 2800000, region: 'West', status: 'AVAILABLE' } }),
    prisma.vehicle.create({ data: { companyId: company.id, registrationNumber: 'DL01CD2003', name: 'Eicher Pro 03', type: 'Van', maxLoadCapacity: 7000, odometer: 45000, acquisitionCost: 1500000, region: 'North', status: 'IN_SHOP' } }),
    prisma.vehicle.create({ data: { companyId: company.id, registrationNumber: 'KA05EF3004', name: 'BharatBenz 04', type: 'Truck', maxLoadCapacity: 31000, odometer: 61000, acquisitionCost: 4200000, region: 'South', status: 'AVAILABLE' } }),
    prisma.vehicle.create({ data: { companyId: company.id, registrationNumber: 'TN09GH4005', name: 'Mahindra Blazo 05', type: 'Truck', maxLoadCapacity: 22000, odometer: 210000, acquisitionCost: 3100000, region: 'South', status: 'RETIRED' } }),
    prisma.vehicle.create({ data: { companyId: company.id, registrationNumber: 'GJ01IJ5006', name: 'Tata Ace 06', type: 'Mini', maxLoadCapacity: 1500, odometer: 30000, acquisitionCost: 600000, region: 'West', status: 'AVAILABLE' } }),
  ]);

  const drivers = await Promise.all([
    prisma.driver.create({ data: { companyId: company.id, name: 'Ramesh Kumar', licenseNumber: 'LIC-1001', licenseCategory: 'HMV', licenseExpiry: daysFromNow(400), contactNumber: '9800000001', safetyScore: 96, status: 'AVAILABLE' } }),
    prisma.driver.create({ data: { companyId: company.id, name: 'Suresh Patil', licenseNumber: 'LIC-1002', licenseCategory: 'HMV', licenseExpiry: daysFromNow(15), contactNumber: '9800000002', safetyScore: 88, status: 'AVAILABLE' } }),
    prisma.driver.create({ data: { companyId: company.id, name: 'Vijay Singh', licenseNumber: 'LIC-1003', licenseCategory: 'LMV', licenseExpiry: daysFromNow(-10), contactNumber: '9800000003', safetyScore: 72, status: 'AVAILABLE' } }),
    prisma.driver.create({ data: { companyId: company.id, name: 'Anil Sharma', licenseNumber: 'LIC-1004', licenseCategory: 'HMV', licenseExpiry: daysFromNow(200), contactNumber: '9800000004', safetyScore: 55, status: 'SUSPENDED' } }),
    prisma.driver.create({ data: { companyId: company.id, name: 'Deepak Rao', licenseNumber: 'LIC-1005', licenseCategory: 'HMV', licenseExpiry: daysFromNow(600), contactNumber: '9800000005', safetyScore: 91, status: 'OFF_DUTY' } }),
  ]);

  await prisma.trip.create({ data: { companyId: company.id, source: 'Mumbai', destination: 'Pune', vehicleId: vehicles[0].id, driverId: drivers[0].id, cargoWeight: 20000, plannedDistance: 150, finalOdometer: 84150, fuelConsumed: 45, revenue: 45000, status: 'COMPLETED', completedAt: daysFromNow(-20) } });
  await prisma.trip.create({ data: { companyId: company.id, source: 'Bangalore', destination: 'Chennai', vehicleId: vehicles[3].id, driverId: drivers[1].id, cargoWeight: 28000, plannedDistance: 350, finalOdometer: 61350, fuelConsumed: 110, revenue: 92000, status: 'COMPLETED', completedAt: daysFromNow(-12) } });
  await prisma.trip.create({ data: { companyId: company.id, source: 'Mumbai', destination: 'Nashik', vehicleId: vehicles[1].id, driverId: drivers[0].id, cargoWeight: 15000, plannedDistance: 170, finalOdometer: 120170, fuelConsumed: 52, revenue: 38000, status: 'COMPLETED', completedAt: daysFromNow(-5) } });

  await prisma.$transaction([
    prisma.trip.create({ data: { companyId: company.id, source: 'Chennai', destination: 'Hyderabad', vehicleId: vehicles[3].id, driverId: drivers[1].id, cargoWeight: 26000, plannedDistance: 630, revenue: 120000, status: 'DISPATCHED' } }),
    prisma.vehicle.update({ where: { id: vehicles[3].id }, data: { status: 'ON_TRIP' } }),
    prisma.driver.update({ where: { id: drivers[1].id }, data: { status: 'ON_TRIP' } }),
  ]);
  await prisma.trip.create({ data: { companyId: company.id, source: 'Mumbai', destination: 'Surat', vehicleId: vehicles[0].id, driverId: drivers[0].id, cargoWeight: 21000, plannedDistance: 280, revenue: 60000, status: 'DRAFT' } });

  await prisma.maintenanceLog.create({ data: { companyId: company.id, vehicleId: vehicles[2].id, type: 'Engine Overhaul', description: 'Coolant leak + turbo service', cost: 85000, status: 'ACTIVE' } });
  await prisma.maintenanceLog.create({ data: { companyId: company.id, vehicleId: vehicles[0].id, type: 'Tyre Replacement', description: 'All 6 tyres', cost: 60000, status: 'CLOSED', closedAt: daysFromNow(-30) } });

  await prisma.fuelLog.createMany({ data: [
    { companyId: company.id, vehicleId: vehicles[0].id, liters: 200, cost: 18000, date: daysFromNow(-20) },
    { companyId: company.id, vehicleId: vehicles[0].id, liters: 180, cost: 16200, date: daysFromNow(-6) },
    { companyId: company.id, vehicleId: vehicles[3].id, liters: 300, cost: 27000, date: daysFromNow(-12) },
    { companyId: company.id, vehicleId: vehicles[1].id, liters: 150, cost: 13500, date: daysFromNow(-5) },
  ] });

  await prisma.expense.createMany({ data: [
    { companyId: company.id, vehicleId: vehicles[0].id, type: 'TOLL', amount: 3200, description: 'Mumbai-Pune expressway', date: daysFromNow(-20) },
    { companyId: company.id, vehicleId: vehicles[3].id, type: 'TOLL', amount: 5400, description: 'NH44', date: daysFromNow(-12) },
    { companyId: company.id, vehicleId: vehicles[1].id, type: 'OTHER', amount: 1200, description: 'Parking + misc', date: daysFromNow(-5) },
  ] });

  console.log('Seed complete. Password for all demo users:', PASSWORD);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });
