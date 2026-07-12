import { Router } from 'express';
import { requirePermission } from '../middleware/rbac';
import { listVehicles, exportVehiclesCsv, listVehicleLookup, listAvailableVehicles, getVehicle, createVehicle, updateVehicle, retireVehicle } from '../controllers/vehicleController';

const router = Router();
router.get('/', requirePermission('VEHICLES', 'VIEW'), listVehicles);
router.get('/export/csv', requirePermission('VEHICLES', 'VIEW'), exportVehiclesCsv);
router.get('/lookup', requirePermission('VEHICLES', 'VIEW'), listVehicleLookup);
router.get('/available', requirePermission('VEHICLES', 'VIEW'), listAvailableVehicles);
router.get('/:id', requirePermission('VEHICLES', 'VIEW'), getVehicle);
router.post('/', requirePermission('VEHICLES', 'CREATE'), createVehicle);
router.put('/:id', requirePermission('VEHICLES', 'UPDATE'), updateVehicle);
router.delete('/:id', requirePermission('VEHICLES', 'DELETE'), retireVehicle);
export default router;
