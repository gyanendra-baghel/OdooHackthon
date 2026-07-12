'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, apiError } from '@/lib/api';
import type { Expense, FuelLog } from '@/lib/types';
import type { FuelInput, ExpenseInput } from '@/lib/validations/fuel';
import SectionCard from '@/components/shared/SectionCard';
import FormModal from '@/components/shared/FormModal';
import FuelLogTable from '@/components/fuel/FuelLogTable';
import FuelLogForm from '@/components/fuel/FuelLogForm';
import ExpenseTable from '@/components/fuel/ExpenseTable';
import ExpenseForm from '@/components/fuel/ExpenseForm';
import { Button } from '@/components/ui/button';

export default function FuelPage() {
  const [fuel, setFuel] = useState<FuelLog[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [fuelOpen, setFuelOpen] = useState(false);
  const [expenseOpen, setExpenseOpen] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([api.get<FuelLog[]>('/fuel'), api.get<Expense[]>('/expenses')])
      .then(([f, e]) => {
        setFuel(f.data);
        setExpenses(e.data);
      })
      .catch((e) => setError(apiError(e)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    Promise.all([api.get<FuelLog[]>('/fuel'), api.get<Expense[]>('/expenses')])
      .then(([f, e]) => {
        setFuel(f.data);
        setExpenses(e.data);
      })
      .catch((e) => setError(apiError(e)))
      .finally(() => setLoading(false));
  }, []);

  const addFuel = async (data: FuelInput) => {
    try {
      await api.post('/fuel', data);
      setFuelOpen(false);
      load();
    } catch (e) {
      setError(apiError(e));
    }
  };

  const addExpense = async (data: ExpenseInput) => {
    try {
      await api.post('/expenses', data);
      setExpenseOpen(false);
      load();
    } catch (e) {
      setError(apiError(e));
    }
  };

  return (
    <div>
      {error && <p className="entity-form__error mb-4">{error}</p>}

      <div className="flex flex-col gap-6">
        <SectionCard title="Fuel Logs">
          <div className="flex justify-end mb-3">
            <Button onClick={() => setFuelOpen(true)}>
              + Add Fuel Log
            </Button>
          </div>
          <FuelLogTable data={fuel} isLoading={loading} />
        </SectionCard>

        <SectionCard title="Expenses">
          <div className="flex justify-end mb-3">
            <Button onClick={() => setExpenseOpen(true)}>
              + Add Expense
            </Button>
          </div>
          <ExpenseTable data={expenses} isLoading={loading} />
        </SectionCard>
      </div>

      <FormModal title="New Fuel Log" isOpen={fuelOpen} onClose={() => setFuelOpen(false)}>
        <FuelLogForm onSubmit={addFuel} onCancel={() => setFuelOpen(false)} />
      </FormModal>
      <FormModal title="New Expense" isOpen={expenseOpen} onClose={() => setExpenseOpen(false)}>
        <ExpenseForm onSubmit={addExpense} onCancel={() => setExpenseOpen(false)} />
      </FormModal>
    </div>
  );
}
