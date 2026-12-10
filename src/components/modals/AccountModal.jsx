import React, { useEffect, useState } from 'react';
import { X, Wallet } from 'lucide-react';
import { ACCOUNT_TYPES } from '../../utils/categories';
import { CURRENCIES } from '../../utils/currency';
import { useFinance } from '../../context/FinanceContext';

export default function AccountModal({ open, onClose, initialData = null }) {
  const { currency, createAccount, updateAccount } = useFinance();

  const [name, setName] = useState('');
  const [type, setType] = useState('Bank Account');
  const [bankName, setBankName] = useState('');
  const [initialBalance, setInitialBalance] = useState('0');
  const [accCurrency, setAccCurrency] = useState(currency || 'USD');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '');
      setType(initialData.type || 'Bank Account');
      setBankName(initialData.bankName || '');
      setInitialBalance(String(initialData.initialBalance ?? 0));
      setAccCurrency(initialData.currency || currency || 'USD');
      setDescription(initialData.description || '');
    } else {
      setName('');
      setType('Bank Account');
      setBankName('');
      setInitialBalance('0');
      setAccCurrency(currency || 'USD');
      setDescription('');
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
        name,
        type,
        bankName,
        initialBalance: Number(initialBalance),
        currency: accCurrency,
        description,
      };
      if (initialData) {
        await updateAccount(initialData._id, payload);
      } else {
        await createAccount(payload);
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
      <div className="ledger-panel animate-fadeInUp w-full max-w-lg border-cyan-400/35 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-300">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                {initialData ? 'Edit Account' : 'Add New Account'}
              </h3>
              <p className="text-xs text-slate-400">
                Link a bank account, savings, cash wallet, or credit card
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
              <label className="ledger-label">Account Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Primary Checking"
                className="ledger-input"
              />
            </div>

            <div>
              <label className="ledger-label">Account Type *</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="ledger-input"
              >
                {ACCOUNT_TYPES.map((t) => (
                  <option key={t} value={t} className="bg-[#0b112b]">
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="ledger-label">Bank / Provider</label>
              <input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="e.g. Chase / HDFC"
                className="ledger-input"
              />
            </div>

            <div>
              <label className="ledger-label">Initial Balance *</label>
              <input
                type="number"
                step="0.01"
                required
                value={initialBalance}
                onChange={(e) => setInitialBalance(e.target.value)}
                className="ledger-input font-mono"
              />
            </div>

            <div>
              <label className="ledger-label">Currency</label>
              <select
                value={accCurrency}
                onChange={(e) => setAccCurrency(e.target.value)}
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
            <label className="ledger-label">Account Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description or usage notes"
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
                ? 'Save Changes'
                : 'Create Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
