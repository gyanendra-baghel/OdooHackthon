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
import { inr } from '@/lib/utils';

export default function FuelPage() {
  const [fuel, setFuel] = useState<FuelLog[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [fuelOpen, setFuelOpen] = useState(false);
  const [expenseOpen, setExpenseOpen] = useState(false);

  const totalFuelCost = fuel.reduce((acc, f) => acc + (Number(f.cost) || 0), 0);
  const totalExpenseCost = expenses.reduce((acc, e) => acc + (Number(e.amount) || 0), 0);
  const grandTotalCost = totalFuelCost + totalExpenseCost;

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
        <SectionCard
          title="Fuel Logs"
          action={
            <Button size="sm" onClick={() => setFuelOpen(true)}>
              + Add Fuel Log
            </Button>
          }
        >
          <FuelLogTable data={fuel} isLoading={loading} />
          <div className="mt-4 flex justify-end border-t border-border pt-3">
            <div className="text-sm font-medium text-muted-foreground">
              Total Fuel Cost:{' '}
              <span className="font-bold text-foreground ml-1">{inr(totalFuelCost)}</span>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Expenses"
          action={
            <Button size="sm" onClick={() => setExpenseOpen(true)}>
              + Add Expense
            </Button>
          }
        >
          <ExpenseTable data={expenses} isLoading={loading} />
          <div className="mt-4 flex justify-end border-t border-border pt-3">
            <div className="text-sm font-medium text-muted-foreground">
              Total Expense Cost:{' '}
              <span className="font-bold text-foreground ml-1">{inr(totalExpenseCost)}</span>
            </div>
          </div>
        </SectionCard>

        <div className="flex justify-end rounded-lg border border-border bg-card p-4 shadow-sm">
          <div className="text-base font-medium text-muted-foreground">
            Total Combined Cost:{' '}
            <span className="font-bold text-foreground ml-2 text-lg">{inr(grandTotalCost)}</span>
          </div>
        </div>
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
