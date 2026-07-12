import { Router } from 'express';
import { requireAuth } from '../middleware/rbac';
import { getDashboard, getDashboardOptions, getAnalytics, exportCsv } from '../controllers/reportsController';

const router = Router();

router.get('/dashboard', requireAuth, getDashboard);
router.get('/dashboard/options', requireAuth, getDashboardOptions);
router.get('/analytics', requireAuth, getAnalytics);
router.get('/export/csv', requireAuth, exportCsv);

export default router;
