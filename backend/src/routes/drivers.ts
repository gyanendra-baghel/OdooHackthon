import { Router } from 'express';
import { requirePermission } from '../middleware/rbac';
import { listDrivers, exportDriversCsv, listAvailableDrivers, getDriver, createDriver, updateDriver, sendLicenseReminder } from '../controllers/driverController';

const router = Router();
router.get('/', requirePermission('DRIVERS', 'VIEW'), listDrivers);
router.get('/export/csv', requirePermission('DRIVERS', 'VIEW'), exportDriversCsv);
router.get('/available', requirePermission('DRIVERS', 'VIEW'), listAvailableDrivers);
router.get('/:id', requirePermission('DRIVERS', 'VIEW'), getDriver);
router.post('/', requirePermission('DRIVERS', 'CREATE'), createDriver);
router.post('/:id/license-reminder', requirePermission('DRIVERS', 'UPDATE'), sendLicenseReminder);
router.put('/:id', requirePermission('DRIVERS', 'UPDATE'), updateDriver);
export default router;
