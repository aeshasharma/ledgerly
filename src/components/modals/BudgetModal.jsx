import React, { useEffect, useState } from 'react';
import { X, Target } from 'lucide-react';
import { EXPENSE_CATEGORIES } from '../../utils/categories';
import { CURRENCIES } from '../../utils/currency';
import { useFinance } from '../../context/FinanceContext';

export default function BudgetModal({ open, onClose, initialData = null }) {
  const { currency, selectedMonth, createBudget, updateBudget } = useFinance();

  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [month, setMonth] = useState(selectedMonth);
  const [limitAmount, setLimitAmount] = useState('');
  const [budgetCurrency, setBudgetCurrency] = useState(currency || 'USD');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initialData) {
      setCategory(initialData.category);
      setMonth(initialData.month);
      setLimitAmount(String(initialData.limitAmount));
      setBudgetCurrency(initialData.currency || currency || 'USD');
      setNotes(initialData.notes || '');
    } else {
      setCategory(EXPENSE_CATEGORIES[0]);
      setMonth(selectedMonth);
      setLimitAmount('');
      setBudgetCurrency(currency || 'USD');
      setNotes('');
    }
    setError('');
  }, [initialData, open, selectedMonth, currency]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (initialData) {
        await updateBudget(initialData._id, {
          limitAmount: Number(limitAmount),
          currency: budgetCurrency,
          notes,
        });
      } else {
        await createBudget({
          category,
          month,
          limitAmount: Number(limitAmount),
          currency: budgetCurrency,
          notes,
        });
      }
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="ledger-panel animate-fadeInUp w-full max-w-md border-purple-400/35 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/20 text-purple-300">
              <Target className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                {initialData ? 'Edit Monthly Budget' : 'Create Monthly Budget'}
              </h3>
              <p className="text-xs text-slate-400">
                Set category spending limits & receive overspending alerts
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="ledger-label">Category</label>
              <select
                value={category}
                disabled={Boolean(initialData)}
                onChange={(e) => setCategory(e.target.value)}
                className="ledger-input disabled:opacity-60"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-[#0b112b]">
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="ledger-label">Month</label>
              <input
                type="month"
                required
                disabled={Boolean(initialData)}
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="ledger-input font-mono disabled:opacity-60"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="ledger-label">Spending Limit *</label>
              <input
                type="number"
                step="0.01"
                min="1"
                required
                value={limitAmount}
                onChange={(e) => setLimitAmount(e.target.value)}
                placeholder="500"
                className="ledger-input font-mono"
              />
            </div>
            <div>
              <label className="ledger-label">Currency</label>
              <select
                value={budgetCurrency}
                onChange={(e) => setBudgetCurrency(e.target.value)}
                className="ledger-input font-mono"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c} className="bg-[#0b112b]">
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="ledger-label">Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional budget notes"
              className="ledger-input"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="ledger-btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="ledger-btn-yellow">
              {loading
                ? 'Saving...'
                : initialData
                ? 'Update Budget'
                : 'Create Budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
