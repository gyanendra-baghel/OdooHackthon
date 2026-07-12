import { Router } from 'express';
import { requirePermission } from '../middleware/rbac';
import { listMaintenance, exportMaintenanceCsv, createMaintenance, closeMaintenance } from '../controllers/maintenanceController';

const router = Router();
router.get('/', requirePermission('MAINTENANCE', 'VIEW'), listMaintenance);
router.get('/export/csv', requirePermission('MAINTENANCE', 'VIEW'), exportMaintenanceCsv);
router.post('/', requirePermission('MAINTENANCE', 'CREATE'), createMaintenance);
router.put('/:id/close', requirePermission('MAINTENANCE', 'UPDATE'), closeMaintenance);
export default router;
