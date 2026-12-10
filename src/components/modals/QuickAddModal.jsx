import React, { useEffect, useState } from 'react';
import {
  X,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Target,
  PiggyBank,
} from 'lucide-react';
import {
  ACCOUNT_TYPES,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
} from '../../utils/categories';
import { CURRENCIES } from '../../utils/currency';
import { useFinance } from '../../context/FinanceContext';

const TABS = [
  { id: 'income', label: 'Add Income', icon: ArrowUpRight },
  { id: 'expense', label: 'Add Expense', icon: ArrowDownRight },
  { id: 'account', label: 'Add Account', icon: Wallet },
  { id: 'budget', label: 'Create Budget', icon: Target },
  { id: 'goal', label: 'Create Savings Goal', icon: PiggyBank },
];

export default function QuickAddModal({ open, initialTab = 'expense', onClose }) {
  const {
    accounts,
    currency,
    selectedMonth,
    createTransaction,
    createAccount,
    createBudget,
    createGoal,
  } = useFinance();

  const [tab, setTab] = useState(initialTab);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Transaction state
  const [txTitle, setTxTitle] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [txAccountId, setTxAccountId] = useState('');
  const [txDate, setTxDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [txMethod, setTxMethod] = useState('Bank Transfer');
  const [txDesc, setTxDesc] = useState('');

  // Account state
  const [accName, setAccName] = useState('');
  const [accType, setAccType] = useState('Bank Account');
  const [accBank, setAccBank] = useState('');
  const [accBalance, setAccBalance] = useState('0');
  const [accCurrency, setAccCurrency] = useState(currency || 'USD');

  // Budget state
  const [budCategory, setBudCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [budMonth, setBudMonth] = useState(selectedMonth);
  const [budLimit, setBudLimit] = useState('');

  // Goal state
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalSaved, setGoalSaved] = useState('0');
  const [goalDate, setGoalDate] = useState(() =>
    new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );

  useEffect(() => {
    if (!open) return;
    setTab(initialTab || 'expense');
    setError('');
    setTxAccountId(accounts[0]?._id || '');
    setAccCurrency(currency || 'USD');
    setBudMonth(selectedMonth);
    setTxCategory(
      initialTab === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]
    );
  }, [open, initialTab, accounts, currency, selectedMonth]);

  if (!open) return null;

  const handleTabSwitch = (nextTab) => {
    setTab(nextTab);
    setError('');
    if (nextTab === 'income') setTxCategory(INCOME_CATEGORIES[0]);
    if (nextTab === 'expense') setTxCategory(EXPENSE_CATEGORIES[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (tab === 'income' || tab === 'expense') {
        if (!txAccountId) {
          throw new Error('Please add an account first (use the Add Account tab).');
        }
        await createTransaction({
          title: txTitle,
          amount: Number(txAmount),
          type: tab,
          category: txCategory,
          accountId: txAccountId,
          date: txDate,
          paymentMethod: txMethod,
          description: txDesc,
        });
        setTxTitle('');
        setTxAmount('');
        setTxDesc('');
      } else if (tab === 'account') {
        await createAccount({
          name: accName,
          type: accType,
          bankName: accBank,
          initialBalance: Number(accBalance),
          currency: accCurrency,
        });
        setAccName('');
        setAccBank('');
        setAccBalance('0');
      } else if (tab === 'budget') {
        await createBudget({
          category: budCategory,
          month: budMonth,
          limitAmount: Number(budLimit),
          currency,
        });
        setBudLimit('');
      } else if (tab === 'goal') {
        await createGoal({
          title: goalTitle,
          targetAmount: Number(goalTarget),
          savedAmount: Number(goalSaved || 0),
          targetDate: goalDate,
          currency,
        });
        setGoalTitle('');
        setGoalTarget('');
        setGoalSaved('0');
      }
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="ledger-panel animate-fadeInUp max-h-[92vh] w-full max-w-2xl overflow-y-auto border-yellow-400/40 bg-[#0d1435]/98 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-400 text-slate-950 shadow-neon">
              <Zap className="h-5 w-5 fill-slate-950" />
            </div>
            <div>
              <h3 className="font-display text-lg font-extrabold text-white">
                QUICK ADD
              </h3>
              <p className="text-xs text-slate-400">
                Add financial records immediately from anywhere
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

        {/* Action Tabs */}
        <div className="mt-5 flex flex-wrap gap-2">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabSwitch(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-blueGlow'
                    : 'border border-indigo-400/25 bg-[#080d24] text-slate-300 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {(tab === 'income' || tab === 'expense') && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="ledger-label">Title *</label>
                  <input
                    type="text"
                    required
                    value={txTitle}
                    onChange={(e) => setTxTitle(e.target.value)}
                    placeholder={
                      tab === 'income' ? 'e.g. Client Retainer' : 'e.g. Dinner'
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
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    placeholder="0.00"
                    className="ledger-input font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="ledger-label">Category *</label>
                  <select
                    value={txCategory}
                    onChange={(e) => setTxCategory(e.target.value)}
                    className="ledger-input"
                  >
                    {(tab === 'income'
                      ? INCOME_CATEGORIES
                      : EXPENSE_CATEGORIES
                    ).map((c) => (
                      <option key={c} value={c} className="bg-[#0b112b]">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="ledger-label">Account *</label>
                  <select
                    value={txAccountId}
                    onChange={(e) => setTxAccountId(e.target.value)}
                    className="ledger-input"
                  >
                    {accounts.length === 0 ? (
                      <option value="" className="bg-[#0b112b]">
                        No accounts — add one first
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
                  <label className="ledger-label">Date</label>
                  <input
                    type="date"
                    required
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                    className="ledger-input font-mono"
                  />
                </div>
                <div>
                  <label className="ledger-label">Payment Method</label>
                  <select
                    value={txMethod}
                    onChange={(e) => setTxMethod(e.target.value)}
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
              <div>
                <label className="ledger-label">Description</label>
                <input
                  type="text"
                  value={txDesc}
                  onChange={(e) => setTxDesc(e.target.value)}
                  placeholder="Optional details"
                  className="ledger-input"
                />
              </div>
            </>
          )}

          {tab === 'account' && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="ledger-label">Account Name *</label>
                  <input
                    type="text"
                    required
                    value={accName}
                    onChange={(e) => setAccName(e.target.value)}
                    placeholder="e.g. Main Savings"
                    className="ledger-input"
                  />
                </div>
                <div>
                  <label className="ledger-label">Account Type *</label>
                  <select
                    value={accType}
                    onChange={(e) => setAccType(e.target.value)}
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
                  <label className="ledger-label">Bank Name</label>
                  <input
                    type="text"
                    value={accBank}
                    onChange={(e) => setAccBank(e.target.value)}
                    placeholder="Optional bank"
                    className="ledger-input"
                  />
                </div>
                <div>
                  <label className="ledger-label">Initial Balance *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={accBalance}
                    onChange={(e) => setAccBalance(e.target.value)}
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
            </>
          )}

          {tab === 'budget' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="ledger-label">Category</label>
                <select
                  value={budCategory}
                  onChange={(e) => setBudCategory(e.target.value)}
                  className="ledger-input"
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
                  value={budMonth}
                  onChange={(e) => setBudMonth(e.target.value)}
                  className="ledger-input font-mono"
                />
              </div>
              <div>
                <label className="ledger-label">Spending Limit ({currency})</label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={budLimit}
                  onChange={(e) => setBudLimit(e.target.value)}
                  placeholder="500"
                  className="ledger-input font-mono"
                />
              </div>
            </div>
          )}

          {tab === 'goal' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="ledger-label">Goal Title *</label>
                <input
                  type="text"
                  required
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder="e.g. Buy a Laptop"
                  className="ledger-input"
                />
              </div>
              <div>
                <label className="ledger-label">Target Amount ({currency}) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={goalTarget}
                  onChange={(e) => setGoalTarget(e.target.value)}
                  placeholder="60000"
                  className="ledger-input font-mono"
                />
              </div>
              <div>
                <label className="ledger-label">Initial Saved ({currency})</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={goalSaved}
                  onChange={(e) => setGoalSaved(e.target.value)}
                  placeholder="0"
                  className="ledger-input font-mono"
                />
              </div>
              <div>
                <label className="ledger-label">Target Date *</label>
                <input
                  type="date"
                  required
                  value={goalDate}
                  onChange={(e) => setGoalDate(e.target.value)}
                  className="ledger-input font-mono"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="ledger-btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="ledger-btn-yellow">
              {loading ? 'Saving...' : 'Save & Update Dashboard'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
