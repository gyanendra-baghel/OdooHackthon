import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/rbac';
import { listMaintenance, createMaintenance, closeMaintenance } from '../controllers/maintenanceController';

const router = Router();
const writers = requireRole('FLEET_MANAGER', 'DISPATCHER', 'SAFETY_OFFICER');

router.get('/', requireAuth, listMaintenance);
router.post('/', writers, createMaintenance);
router.put('/:id/close', writers, closeMaintenance);

export default router;
