import { Router } from 'express';
import { requirePermission } from '../middleware/rbac';
import { listFuel, createFuel, listExpenses, createExpense } from '../controllers/fuelController';

const router = Router();
router.get('/fuel', requirePermission('FUEL', 'VIEW'), listFuel);
router.post('/fuel', requirePermission('FUEL', 'CREATE'), createFuel);
router.get('/expenses', requirePermission('EXPENSES', 'VIEW'), listExpenses);
router.post('/expenses', requirePermission('EXPENSES', 'CREATE'), createExpense);
export default router;
