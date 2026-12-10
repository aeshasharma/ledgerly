import React, { useEffect, useState } from 'react';
import { X, PiggyBank } from 'lucide-react';
import { CURRENCIES } from '../../utils/currency';
import { useFinance } from '../../context/FinanceContext';

export default function GoalModal({ open, onClose, initialData = null }) {
  const { currency, createGoal, updateGoal } = useFinance();

  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState('0');
  const [targetDate, setTargetDate] = useState('');
  const [goalCurrency, setGoalCurrency] = useState(currency || 'USD');
  const [category, setCategory] = useState('Tech & Gear');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initialData) {
      setTitle(initialData.title || '');
      setTargetAmount(String(initialData.targetAmount ?? ''));
      setSavedAmount(String(initialData.savedAmount ?? 0));
      setTargetDate(
        initialData.targetDate
          ? new Date(initialData.targetDate).toISOString().slice(0, 10)
          : ''
      );
      setGoalCurrency(initialData.currency || currency || 'USD');
      setCategory(initialData.category || 'General');
      setNotes(initialData.notes || '');
    } else {
      const nextQuarter = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10);
      setTitle('');
      setTargetAmount('');
      setSavedAmount('0');
      setTargetDate(nextQuarter);
      setGoalCurrency(currency || 'USD');
      setCategory('General');
      setNotes('');
    }
    setError('');
  }, [initialData, open, currency]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        title,
        targetAmount: Number(targetAmount),
        savedAmount: Number(savedAmount || 0),
        targetDate,
        currency: goalCurrency,
        category,
        notes,
      };
      if (initialData) {
        await updateGoal(initialData._id, payload);
      } else {
        await createGoal(payload);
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
      <div className="ledger-panel animate-fadeInUp w-full max-w-lg border-yellow-400/35 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-400/15 text-yellow-300">
              <PiggyBank className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                {initialData ? 'Edit Savings Goal' : 'Create Savings Goal'}
              </h3>
              <p className="text-xs text-slate-400">
                Track milestones and target completion dates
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
              <label className="ledger-label">Goal Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Buy a Laptop"
                className="ledger-input"
              />
            </div>

            <div>
              <label className="ledger-label">Goal Category</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Emergency Fund, Travel"
                className="ledger-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="ledger-label">Target Amount *</label>
              <input
                type="number"
                step="0.01"
                min="1"
                required
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                placeholder="60000"
                className="ledger-input font-mono"
              />
            </div>

            <div>
              <label className="ledger-label">Saved So Far</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={savedAmount}
                onChange={(e) => setSavedAmount(e.target.value)}
                placeholder="20000"
                className="ledger-input font-mono"
              />
            </div>

            <div>
              <label className="ledger-label">Currency</label>
              <select
                value={goalCurrency}
                onChange={(e) => setGoalCurrency(e.target.value)}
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
            <label className="ledger-label">Target Date *</label>
            <input
              type="date"
              required
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="ledger-input font-mono"
            />
          </div>

          <div>
            <label className="ledger-label">Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional milestone notes"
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
                ? 'Update Goal'
                : 'Create Goal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
