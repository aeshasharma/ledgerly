import React, { useEffect, useState } from 'react';
import { X, ArrowLeftRight } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
} from '../../utils/categories';
import { useFinance } from '../../context/FinanceContext';

export default function TransactionModal({
  open,
  onClose,
  initialData = null,
  defaultType = 'expense',
  defaultDate = '',
}) {
  const { accounts, createTransaction, updateTransaction } = useFinance();

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState(defaultType);
  const [category, setCategory] = useState('');
  const [accountId, setAccountId] = useState('');
  const [date, setDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer');
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('completed');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initialData) {
      setTitle(initialData.title || '');
      setAmount(String(initialData.amount ?? ''));
      setType(initialData.type || 'expense');
      setCategory(initialData.category || '');
      setAccountId(
        initialData.accountId?._id || initialData.accountId || accounts[0]?._id || ''
      );
      setDate(
        initialData.date
          ? new Date(initialData.date).toISOString().slice(0, 10)
          : new Date().toISOString().slice(0, 10)
      );
      setPaymentMethod(initialData.paymentMethod || 'Bank Transfer');
      setDescription(initialData.description || '');
      setNotes(initialData.notes || '');
      setStatus(initialData.status || 'completed');
    } else {
      const nextType = defaultType || 'expense';
      setTitle('');
      setAmount('');
      setType(nextType);
      setCategory(
        nextType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]
      );
      setAccountId(accounts[0]?._id || '');
      setDate(defaultDate || new Date().toISOString().slice(0, 10));
      setPaymentMethod('Bank Transfer');
      setDescription('');
      setNotes('');
      setStatus('completed');
    }
    setError('');
  }, [initialData, open, defaultType, defaultDate, accounts]);

  if (!open) return null;

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (nextType) => {
    setType(nextType);
    const list = nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!list.includes(category)) {
      setCategory(list[0]);
    }
    if (nextType === 'income') {
      setStatus('completed');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!accountId) {
      setError('Please create an account first before adding a transaction.');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        title,
        amount: Number(amount),
        type,
        category,
        accountId,
        date,
        paymentMethod,
        description,
        notes,
        status: type === 'expense' ? status : 'completed',
        isBill: status === 'upcoming' || category === 'Bills',
      };
      if (initialData) {
        await updateTransaction(initialData._id, payload);
      } else {
        await createTransaction(payload);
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
      <div className="ledger-panel animate-fadeInUp max-h-[90vh] w-full max-w-xl overflow-y-auto border-yellow-400/35 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-400/15 text-yellow-300">
              <ArrowLeftRight className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                {initialData ? 'Edit Transaction' : 'Add Transaction'}
              </h3>
              <p className="text-xs text-slate-400">
                Record income, expenses, or schedule upcoming bills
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
          {/* Type Switch */}
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-indigo-400/20 bg-[#070b1e] p-1">
            <button
              type="button"
              onClick={() => handleTypeChange('income')}
              className={`rounded-lg py-2 text-xs font-bold uppercase tracking-wider transition ${
                type === 'income'
                  ? 'bg-emerald-500 text-slate-950 shadow-lg'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Income (+)
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('expense')}
              className={`rounded-lg py-2 text-xs font-bold uppercase tracking-wider transition ${
                type === 'expense'
                  ? 'bg-rose-500 text-white shadow-lg'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Expense (-)
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="ledger-label">Transaction Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  type === 'income' ? 'e.g. Monthly Salary' : 'e.g. Grocery Run'
                }
                className="ledger-input"
              />
            </div>

            <div>
              <label className="ledger-label">Amount *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="ledger-input font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="ledger-label">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="ledger-input"
              >
                {categories.map((c) => (
                  <option key={c} value={c} className="bg-[#0b112b]">
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="ledger-label">Account *</label>
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                required
                className="ledger-input"
              >
                {accounts.length === 0 ? (
                  <option value="" className="bg-[#0b112b]">
                    No accounts yet — create one first
                  </option>
                ) : (
                  accounts.map((a) => (
                    <option key={a._id} value={a._id} className="bg-[#0b112b]">
                      {a.name} ({a.currency})
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="ledger-label">Date *</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="ledger-input font-mono"
              />
            </div>

            <div>
              <label className="ledger-label">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="ledger-input"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m} className="bg-[#0b112b]">
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {type === 'expense' && (
            <div className="flex items-center gap-3 rounded-xl border border-indigo-400/20 bg-[#080d24] px-3.5 py-2.5">
              <input
                id="upcoming-bill-checkbox"
                type="checkbox"
                checked={status === 'upcoming'}
                onChange={(e) =>
                  setStatus(e.target.checked ? 'upcoming' : 'completed')
                }
                className="h-4 w-4 accent-yellow-400"
              />
              <label
                htmlFor="upcoming-bill-checkbox"
                className="text-xs font-medium text-slate-300"
              >
                Schedule as <span className="font-bold text-yellow-300">Upcoming Bill Payment</span> (shows on Calendar & alerts without deducting balance until paid)
              </label>
            </div>
          )}

          <div>
            <label className="ledger-label">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Merchant, client, or brief details"
              className="ledger-input"
            />
          </div>

          <div>
            <label className="ledger-label">Optional Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional notes..."
              className="ledger-input resize-none"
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
                ? 'Update Transaction'
                : 'Save Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
