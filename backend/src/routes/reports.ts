import { Router } from 'express';
import { requirePermission } from '../middleware/rbac';
import { getDashboard, getDashboardOptions, getAnalytics, exportCsv } from '../controllers/reportsController';

const router = Router();
router.get('/dashboard', requirePermission('DASHBOARD', 'VIEW'), getDashboard);
router.get('/dashboard/options', requirePermission('DASHBOARD', 'VIEW'), getDashboardOptions);
router.get('/analytics', requirePermission('REPORTS', 'VIEW'), getAnalytics);
router.get('/export/csv', requirePermission('REPORTS', 'VIEW'), exportCsv);
export default router;
