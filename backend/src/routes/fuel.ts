import { Router } from 'express';
import { requireAuth } from '../middleware/rbac';
import { listFuel, createFuel, listExpenses, createExpense } from '../controllers/fuelController';

const router = Router();

// Fuel & Expenses: all authenticated roles may read and write.
router.get('/fuel', requireAuth, listFuel);
router.post('/fuel', requireAuth, createFuel);
router.get('/expenses', requireAuth, listExpenses);
router.post('/expenses', requireAuth, createExpense);

export default router;
