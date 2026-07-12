import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/rbac';
import {
  listVehicles,
  listAvailableVehicles,
  getVehicle,
  createVehicle,
  updateVehicle,
  retireVehicle,
} from '../controllers/vehicleController';

const router = Router();

router.get('/', requireAuth, listVehicles);
router.get('/available', requireAuth, listAvailableVehicles);
router.get('/:id', requireAuth, getVehicle);
router.post('/', requireRole('FLEET_MANAGER'), createVehicle);
router.put('/:id', requireRole('FLEET_MANAGER'), updateVehicle);
router.delete('/:id', requireRole('FLEET_MANAGER'), retireVehicle);

export default router;
