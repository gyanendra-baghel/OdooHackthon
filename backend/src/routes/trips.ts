import { Router } from 'express';
import { requirePermission } from '../middleware/rbac';
import { listTrips, exportTripsCsv, getTrip, createTrip, dispatchTrip, completeTrip, cancelTrip } from '../controllers/tripController';

const router = Router();
router.get('/', requirePermission('TRIPS', 'VIEW'), listTrips);
router.get('/export/csv', requirePermission('TRIPS', 'VIEW'), exportTripsCsv);
router.get('/:id', requirePermission('TRIPS', 'VIEW'), getTrip);
router.post('/', requirePermission('TRIPS', 'CREATE'), createTrip);
router.put('/:id/dispatch', requirePermission('TRIPS', 'UPDATE'), dispatchTrip);
router.put('/:id/complete', requirePermission('TRIPS', 'UPDATE'), completeTrip);
router.put('/:id/cancel', requirePermission('TRIPS', 'UPDATE'), cancelTrip);
export default router;
