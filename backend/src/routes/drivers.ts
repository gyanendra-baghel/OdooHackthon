import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/rbac';
import {
  listDrivers,
  listAvailableDrivers,
  getDriver,
  createDriver,
  updateDriver,
} from '../controllers/driverController';

const router = Router();

router.get('/', requireAuth, listDrivers);
router.get('/available', requireAuth, listAvailableDrivers);
router.get('/:id', requireAuth, getDriver);
router.post('/', requireRole('FLEET_MANAGER', 'SAFETY_OFFICER'), createDriver);
router.put('/:id', requireRole('FLEET_MANAGER', 'SAFETY_OFFICER'), updateDriver);

export default router;
