import { Router } from 'express';
import { requirePermission } from '../middleware/rbac';
import { listDrivers, exportDriversCsv, listAvailableDrivers, getDriver, createDriver, updateDriver } from '../controllers/driverController';

const router = Router();
router.get('/', requirePermission('DRIVERS', 'VIEW'), listDrivers);
router.get('/export/csv', requirePermission('DRIVERS', 'VIEW'), exportDriversCsv);
router.get('/available', requirePermission('DRIVERS', 'VIEW'), listAvailableDrivers);
router.get('/:id', requirePermission('DRIVERS', 'VIEW'), getDriver);
router.post('/', requirePermission('DRIVERS', 'CREATE'), createDriver);
router.put('/:id', requirePermission('DRIVERS', 'UPDATE'), updateDriver);
export default router;
