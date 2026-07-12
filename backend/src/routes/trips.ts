import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/rbac';
import {
  listTrips,
  getTrip,
  createTrip,
  dispatchTrip,
  completeTrip,
  cancelTrip,
} from '../controllers/tripController';

const router = Router();
const dispatchers = requireRole('FLEET_MANAGER', 'DISPATCHER');

router.get('/', requireAuth, listTrips);
router.get('/:id', requireAuth, getTrip);
router.post('/', dispatchers, createTrip);
router.put('/:id/dispatch', dispatchers, dispatchTrip);
router.put('/:id/complete', dispatchers, completeTrip);
router.put('/:id/cancel', dispatchers, cancelTrip);

export default router;
