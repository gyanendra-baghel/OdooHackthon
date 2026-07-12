import { prisma } from '../src/lib/prisma';
import { auth } from '../src/auth';

const USERS = [
  { email: 'manager@transitops.dev', name: 'Fleet Manager', role: 'FLEET_MANAGER' },
  { email: 'dispatcher@transitops.dev', name: 'Dispatcher', role: 'DISPATCHER' },
  { email: 'safety@transitops.dev', name: 'Safety Officer', role: 'SAFETY_OFFICER' },
  { email: 'finance@transitops.dev', name: 'Financial Analyst', role: 'FINANCIAL_ANALYST' },
];
const PASSWORD = 'Password123!';

function daysFromNow(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
}

async function main() {
  console.log('Seeding TransitOps...');

  // --- Wipe domain tables (keep idempotent) ---
  await prisma.expense.deleteMany();
  await prisma.fuelLog.deleteMany();
  await prisma.maintenanceLog.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.driver.deleteMany();
  await prisma.vehicle.deleteMany();

  // --- Users (via BetterAuth so password hashing matches sign-in) ---
  for (const u of USERS) {
    const existing = await prisma.user.findUnique({ where: { email: u.email } });
    if (!existing) {
      await auth.api.signUpEmail({ body: { email: u.email, password: PASSWORD, name: u.name } });
    }
    await prisma.user.update({ where: { email: u.email }, data: { role: u.role as any } });
    console.log(`  user ${u.email} (${u.role})`);
  }

  // --- Vehicles ---
  const vehicles = await Promise.all([
    prisma.vehicle.create({ data: { registrationNumber: 'MH12AB1001', name: 'Tata Prima 01', type: 'Truck', maxLoadCapacity: 25000, odometer: 84000, acquisitionCost: 3500000, region: 'West', status: 'AVAILABLE' } }),
    prisma.vehicle.create({ data: { registrationNumber: 'MH12AB1002', name: 'Ashok Leyland 02', type: 'Truck', maxLoadCapacity: 18000, odometer: 120000, acquisitionCost: 2800000, region: 'West', status: 'AVAILABLE' } }),
    prisma.vehicle.create({ data: { registrationNumber: 'DL01CD2003', name: 'Eicher Pro 03', type: 'Van', maxLoadCapacity: 7000, odometer: 45000, acquisitionCost: 1500000, region: 'North', status: 'IN_SHOP' } }),
    prisma.vehicle.create({ data: { registrationNumber: 'KA05EF3004', name: 'BharatBenz 04', type: 'Truck', maxLoadCapacity: 31000, odometer: 61000, acquisitionCost: 4200000, region: 'South', status: 'AVAILABLE' } }),
    prisma.vehicle.create({ data: { registrationNumber: 'TN09GH4005', name: 'Mahindra Blazo 05', type: 'Truck', maxLoadCapacity: 22000, odometer: 210000, acquisitionCost: 3100000, region: 'South', status: 'RETIRED' } }),
    prisma.vehicle.create({ data: { registrationNumber: 'GJ01IJ5006', name: 'Tata Ace 06', type: 'Mini', maxLoadCapacity: 1500, odometer: 30000, acquisitionCost: 600000, region: 'West', status: 'AVAILABLE' } }),
  ]);

  // --- Drivers ---
  const drivers = await Promise.all([
    prisma.driver.create({ data: { name: 'Ramesh Kumar', licenseNumber: 'LIC-1001', licenseCategory: 'HMV', licenseExpiry: daysFromNow(400), contactNumber: '9800000001', safetyScore: 96, status: 'AVAILABLE' } }),
    prisma.driver.create({ data: { name: 'Suresh Patil', licenseNumber: 'LIC-1002', licenseCategory: 'HMV', licenseExpiry: daysFromNow(15), contactNumber: '9800000002', safetyScore: 88, status: 'AVAILABLE' } }),
    prisma.driver.create({ data: { name: 'Vijay Singh', licenseNumber: 'LIC-1003', licenseCategory: 'LMV', licenseExpiry: daysFromNow(-10), contactNumber: '9800000003', safetyScore: 72, status: 'AVAILABLE' } }),
    prisma.driver.create({ data: { name: 'Anil Sharma', licenseNumber: 'LIC-1004', licenseCategory: 'HMV', licenseExpiry: daysFromNow(200), contactNumber: '9800000004', safetyScore: 55, status: 'SUSPENDED' } }),
    prisma.driver.create({ data: { name: 'Deepak Rao', licenseNumber: 'LIC-1005', licenseCategory: 'HMV', licenseExpiry: daysFromNow(600), contactNumber: '9800000005', safetyScore: 91, status: 'OFF_DUTY' } }),
  ]);

  // --- Completed trips (history for analytics) ---
  await prisma.trip.create({ data: { source: 'Mumbai', destination: 'Pune', vehicleId: vehicles[0].id, driverId: drivers[0].id, cargoWeight: 20000, plannedDistance: 150, finalOdometer: 84150, fuelConsumed: 45, revenue: 45000, status: 'COMPLETED', completedAt: daysFromNow(-20) } });
  await prisma.trip.create({ data: { source: 'Bangalore', destination: 'Chennai', vehicleId: vehicles[3].id, driverId: drivers[1].id, cargoWeight: 28000, plannedDistance: 350, finalOdometer: 61350, fuelConsumed: 110, revenue: 92000, status: 'COMPLETED', completedAt: daysFromNow(-12) } });
  await prisma.trip.create({ data: { source: 'Mumbai', destination: 'Nashik', vehicleId: vehicles[1].id, driverId: drivers[0].id, cargoWeight: 15000, plannedDistance: 170, finalOdometer: 120170, fuelConsumed: 52, revenue: 38000, status: 'COMPLETED', completedAt: daysFromNow(-5) } });

  // --- Active DISPATCHED trip (vehicle + driver locked ON_TRIP) ---
  const v = vehicles[3];
  const d = drivers[1];
  await prisma.$transaction([
    prisma.trip.create({ data: { source: 'Chennai', destination: 'Hyderabad', vehicleId: v.id, driverId: d.id, cargoWeight: 26000, plannedDistance: 630, revenue: 120000, status: 'DISPATCHED' } }),
    prisma.vehicle.update({ where: { id: v.id }, data: { status: 'ON_TRIP' } }),
    prisma.driver.update({ where: { id: d.id }, data: { status: 'ON_TRIP' } }),
  ]);

  // --- Draft trip ---
  await prisma.trip.create({ data: { source: 'Mumbai', destination: 'Surat', vehicleId: vehicles[0].id, driverId: drivers[0].id, cargoWeight: 21000, plannedDistance: 280, revenue: 60000, status: 'DRAFT' } });

  // --- Maintenance (vehicle[2] is IN_SHOP due to active log) ---
  await prisma.maintenanceLog.create({ data: { vehicleId: vehicles[2].id, type: 'Engine Overhaul', description: 'Coolant leak + turbo service', cost: 85000, status: 'ACTIVE' } });
  await prisma.maintenanceLog.create({ data: { vehicleId: vehicles[0].id, type: 'Tyre Replacement', description: 'All 6 tyres', cost: 60000, status: 'CLOSED', closedAt: daysFromNow(-30) } });

  // --- Fuel logs ---
  await prisma.fuelLog.createMany({
    data: [
      { vehicleId: vehicles[0].id, liters: 200, cost: 18000, date: daysFromNow(-20) },
      { vehicleId: vehicles[0].id, liters: 180, cost: 16200, date: daysFromNow(-6) },
      { vehicleId: vehicles[3].id, liters: 300, cost: 27000, date: daysFromNow(-12) },
      { vehicleId: vehicles[1].id, liters: 150, cost: 13500, date: daysFromNow(-5) },
    ],
  });

  // --- Expenses ---
  await prisma.expense.createMany({
    data: [
      { vehicleId: vehicles[0].id, type: 'TOLL', amount: 3200, description: 'Mumbai-Pune expressway', date: daysFromNow(-20) },
      { vehicleId: vehicles[3].id, type: 'TOLL', amount: 5400, description: 'NH44', date: daysFromNow(-12) },
      { vehicleId: vehicles[1].id, type: 'OTHER', amount: 1200, description: 'Parking + misc', date: daysFromNow(-5) },
    ],
  });

  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
