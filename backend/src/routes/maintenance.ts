import { Router } from 'express';
import { requirePermission } from '../middleware/rbac';
import { listMaintenance, createMaintenance, closeMaintenance } from '../controllers/maintenanceController';

const router = Router();
router.get('/', requirePermission('MAINTENANCE', 'VIEW'), listMaintenance);
router.post('/', requirePermission('MAINTENANCE', 'CREATE'), createMaintenance);
router.put('/:id/close', requirePermission('MAINTENANCE', 'UPDATE'), closeMaintenance);
export default router;
