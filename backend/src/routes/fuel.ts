import { Router } from 'express';
import { requirePermission } from '../middleware/rbac';
import { listFuel, exportFuelCsv, createFuel, listExpenses, exportExpensesCsv, createExpense } from '../controllers/fuelController';

const router = Router();
router.get('/fuel', requirePermission('FUEL', 'VIEW'), listFuel);
router.get('/fuel/export/csv', requirePermission('FUEL', 'VIEW'), exportFuelCsv);
router.post('/fuel', requirePermission('FUEL', 'CREATE'), createFuel);
router.get('/expenses', requirePermission('EXPENSES', 'VIEW'), listExpenses);
router.get('/expenses/export/csv', requirePermission('EXPENSES', 'VIEW'), exportExpensesCsv);
router.post('/expenses', requirePermission('EXPENSES', 'CREATE'), createExpense);
export default router;
