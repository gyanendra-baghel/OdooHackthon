import { Router } from 'express';
import { requireAuth } from '../middleware/rbac';
import { getDashboard, getAnalytics, exportCsv } from '../controllers/reportsController';

const router = Router();

router.get('/dashboard', requireAuth, getDashboard);
router.get('/analytics', requireAuth, getAnalytics);
router.get('/export/csv', requireAuth, exportCsv);

export default router;
