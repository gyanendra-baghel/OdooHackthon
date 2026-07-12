import React from 'react';
import type { Trip, Vehicle, Driver } from '@/lib/types';
import { fmtDate, num, inr, ROLE_LABEL } from '@/lib/utils';

// Helper to format date cleanly
const formatPrintDate = (dStr?: string | null) => {
  if (!dStr) return '—';
  try {
    return new Date(dStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dStr;
  }
};

// 1. Trip Manifest PDF Template
export function TripManifestPrint({ trip }: { trip: Trip }) {
  return (
    <div className="print-only p-10 text-black bg-white min-h-screen">
      <div className="border-b-2 border-black pb-4 mb-6 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold uppercase tracking-tight">Trip Dispatch Manifest</h1>
          <p className="text-xs text-slate-500">TransitOps Logistics Platform</p>
        </div>
        <div className="text-right text-xs">
          <p className="font-semibold text-sm">Manifest ID: TRP-{trip.id.substring(0, 8).toUpperCase()}</p>
          <p className="text-slate-500 mt-1">Generated: {formatPrintDate(new Date().toISOString())}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-8">
        <div className="border border-slate-200 rounded p-4">
          <h2 className="text-xs font-bold uppercase text-slate-500 border-b pb-1 mb-2">Route Details</h2>
          <table className="w-full text-xs space-y-1">
            <tbody>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">Source:</td><td>{trip.source}</td></tr>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">Destination:</td><td>{trip.destination}</td></tr>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">Planned Distance:</td><td>{num(trip.plannedDistance)} km</td></tr>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">Cargo Weight:</td><td>{num(trip.cargoWeight)} kg</td></tr>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">Dispatch Date:</td><td>{formatPrintDate(trip.createdAt)}</td></tr>
            </tbody>
          </table>
        </div>

        <div className="border border-slate-200 rounded p-4">
          <h2 className="text-xs font-bold uppercase text-slate-500 border-b pb-1 mb-2">Resource Allocation</h2>
          <table className="w-full text-xs space-y-1">
            <tbody>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">Driver Name:</td><td>{trip.driver?.name ?? '—'}</td></tr>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">License No.:</td><td>{trip.driver?.licenseNumber ?? '—'}</td></tr>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">License Cat:</td><td>{trip.driver?.licenseCategory ?? '—'}</td></tr>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">Vehicle model:</td><td>{trip.vehicle?.name ?? '—'}</td></tr>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">Registration:</td><td>{trip.vehicle?.registrationNumber ?? '—'}</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="border border-slate-200 rounded p-4 mb-8 bg-slate-50">
        <h3 className="text-xs font-bold uppercase text-slate-500 mb-2">Driver Instructions & Safety Compliance</h3>
        <ul className="list-disc pl-4 text-xs space-y-1 text-slate-700">
          <li>Ensure physical load distribution matches vehicle load capacity constraints.</li>
          <li>Verify cargo seal integrity prior to departure and log initial odometer reading.</li>
          <li>Carry this physical printed manifest at all times during transit for checkpoint audits.</li>
          <li>Report any delay, breakdown, or safety incidents immediately to dispatch.</li>
        </ul>
      </div>

      <div className="mt-16 grid grid-cols-2 gap-16 text-center text-xs">
        <div>
          <div className="border-b border-black w-48 mx-auto mb-1 h-8"></div>
          <p className="font-semibold">Dispatcher Signature</p>
          <p className="text-slate-400">Date: ____/____/________</p>
        </div>
        <div>
          <div className="border-b border-black w-48 mx-auto mb-1 h-8"></div>
          <p className="font-semibold">Driver Signature</p>
          <p className="text-slate-400">Date: ____/____/________</p>
        </div>
      </div>
    </div>
  );
}

// 2. Vehicle Service History & Compliance PDF Template
interface FullVehicle extends Vehicle {
  trips?: { id: string; source: string; destination: string; status: string; createdAt: string }[];
  fuelLogs?: { id: string; liters: number; cost: number; date: string }[];
}

export function VehicleHistoryPrint({ vehicle }: { vehicle: FullVehicle }) {
  const totalLiters = vehicle.fuelLogs?.reduce((sum, log) => sum + log.liters, 0) ?? 0;
  const totalFuelCost = vehicle.fuelLogs?.reduce((sum, log) => sum + log.cost, 0) ?? 0;

  return (
    <div className="print-only p-10 text-black bg-white min-h-screen">
      <div className="border-b-2 border-black pb-4 mb-6 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold uppercase tracking-tight">Vehicle Compliance & Service Report</h1>
          <p className="text-xs text-slate-500">TransitOps Fleet Registry</p>
        </div>
        <div className="text-right text-xs">
          <p className="font-semibold text-sm">Reg: {vehicle.registrationNumber}</p>
          <p className="text-slate-500 mt-1">Generated: {formatPrintDate(new Date().toISOString())}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-8">
        <div className="border border-slate-200 rounded p-4">
          <h2 className="text-xs font-bold uppercase text-slate-500 border-b pb-1 mb-2">Specifications</h2>
          <table className="w-full text-xs space-y-1">
            <tbody>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">Registration:</td><td>{vehicle.registrationNumber}</td></tr>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">Model Name:</td><td>{vehicle.name}</td></tr>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">Body Type:</td><td>{vehicle.type}</td></tr>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">Odometer:</td><td>{num(vehicle.odometer)} km</td></tr>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">Acquisition Cost:</td><td>{inr(vehicle.acquisitionCost)}</td></tr>
            </tbody>
          </table>
        </div>

        <div className="border border-slate-200 rounded p-4">
          <h2 className="text-xs font-bold uppercase text-slate-500 border-b pb-1 mb-2">Operational Analytics</h2>
          <table className="w-full text-xs space-y-1">
            <tbody>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">Active Status:</td><td className="font-semibold">{vehicle.status}</td></tr>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">Max Load Capacity:</td><td>{num(vehicle.maxLoadCapacity)} kg</td></tr>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">Operating Region:</td><td>{vehicle.region ?? '—'}</td></tr>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">Total Fuel Logs:</td><td>{vehicle.fuelLogs?.length ?? 0} refills</td></tr>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">Fuel Consumption:</td><td>{num(totalLiters)} L ({inr(totalFuelCost)})</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-xs font-bold uppercase text-slate-500 mb-2">Recent Dispatch Activity</h2>
        {vehicle.trips && vehicle.trips.length > 0 ? (
          <table className="w-full text-xs border border-collapse text-left">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200">
                <th className="p-2 border-r">Route</th>
                <th className="p-2 border-r">Date</th>
                <th className="p-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {vehicle.trips.map((t) => (
                <tr key={t.id} className="border-b">
                  <td className="p-2 border-r font-medium">{t.source} → {t.destination}</td>
                  <td className="p-2 border-r text-slate-500">{formatPrintDate(t.createdAt)}</td>
                  <td className="p-2">{t.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-xs text-slate-400">No registered trip logs for this vehicle.</p>
        )}
      </div>

      <div className="mt-16 text-center text-xs text-slate-400">
        <p className="border-t pt-4">TransitOps Compliance Audit Verification Sheet • End of Report</p>
      </div>
    </div>
  );
}

// 3. Driver Profile & Safety Scorecard PDF Template
export function DriverProfilePrint({ driver }: { driver: Driver }) {
  return (
    <div className="print-only p-10 text-black bg-white min-h-screen">
      <div className="border-b-2 border-black pb-4 mb-6 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold uppercase tracking-tight">Driver Performance & Safety Scorecard</h1>
          <p className="text-xs text-slate-500">TransitOps Personnel Management</p>
        </div>
        <div className="text-right text-xs">
          <p className="font-semibold text-sm">Driver: {driver.name}</p>
          <p className="text-slate-500 mt-1">Generated: {formatPrintDate(new Date().toISOString())}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-8">
        <div className="border border-slate-200 rounded p-4">
          <h2 className="text-xs font-bold uppercase text-slate-500 border-b pb-1 mb-2">Driver Credentials</h2>
          <table className="w-full text-xs space-y-1">
            <tbody>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">Full Name:</td><td>{driver.name}</td></tr>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">License Number:</td><td>{driver.licenseNumber}</td></tr>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">License Category:</td><td>{driver.licenseCategory}</td></tr>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">License Expiry:</td><td className="font-medium text-red-600">{formatPrintDate(driver.licenseExpiry)}</td></tr>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">Contact Phone:</td><td>{driver.contactNumber}</td></tr>
            </tbody>
          </table>
        </div>

        <div className="border border-slate-200 rounded p-4 flex flex-col justify-between">
          <div>
            <h2 className="text-xs font-bold uppercase text-slate-500 border-b pb-1 mb-2">Safety Score</h2>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-4xl font-extrabold">{num(driver.safetyScore)}</span>
              <span className="text-xs text-slate-400">/ 100 points</span>
            </div>
          </div>
          <table className="w-full text-xs space-y-1">
            <tbody>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">Status:</td><td className="font-semibold">{driver.status}</td></tr>
              <tr><td className="font-medium text-slate-500 pr-4 py-1">Created:</td><td>{formatPrintDate(driver.createdAt)}</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="border border-slate-200 rounded p-4 mb-8 bg-slate-50">
        <h3 className="text-xs font-bold uppercase text-slate-500 mb-2">Safety Officer Compliance Audit</h3>
        <p className="text-xs text-slate-700 leading-relaxed mb-3">
          This safety scorecard represents the driver's current operational standing based on logs, dispatcher assessments, and safety violations. Drivers with a safety score below 80 are subject to performance improvement protocols.
        </p>
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div className="flex gap-2">
            <span className="font-bold text-slate-500">License Verification:</span>
            <span>{new Date(driver.licenseExpiry) > new Date() ? '✅ VALID / ACTIVE' : '❌ EXPIRED'}</span>
          </div>
          <div className="flex gap-2">
            <span className="font-bold text-slate-500">Assessed Compliance:</span>
            <span>{driver.safetyScore >= 90 ? '🌟 EXCELLENT' : driver.safetyScore >= 80 ? '✅ COMPLIANT' : '⚠️ WATCHLIST'}</span>
          </div>
        </div>
      </div>

      <div className="mt-24 grid grid-cols-2 gap-16 text-center text-xs">
        <div>
          <div className="border-b border-black w-48 mx-auto mb-1 h-8"></div>
          <p className="font-semibold">Safety Officer Signature</p>
        </div>
        <div>
          <div className="border-b border-black w-48 mx-auto mb-1 h-8"></div>
          <p className="font-semibold">Driver Acknowledgment Signature</p>
        </div>
      </div>
    </div>
  );
}
