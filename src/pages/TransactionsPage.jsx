import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Plus,
  Search,
  Pencil,
  Trash2,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
} from '../utils/categories';
import { convertCurrency, formatCurrency } from '../utils/currency';
import TransactionModal from '../components/modals/TransactionModal';
import ConfirmDialog from '../components/modals/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';

export default function TransactionsPage() {
  const {
    transactions,
    accounts,
    currency,
    deleteTransaction,
    payUpcomingBill,
  } = useFinance();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [accountFilter, setAccountFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('date_desc');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [defaultType, setDefaultType] = useState('expense');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const allCategories = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      const accId = tx.accountId?._id || tx.accountId;
      if (accountFilter !== 'all' && accId !== accountFilter) return false;
      if (methodFilter !== 'all' && tx.paymentMethod !== methodFilter) return false;
      if (statusFilter !== 'all' && tx.status !== statusFilter) return false;

      const dStr = new Date(tx.date).toISOString().slice(0, 10);
      if (startDate && dStr < startDate) return false;
      if (endDate && dStr > endDate) return false;

      if (q) {
        const hay = `${tx.title} ${tx.category} ${tx.description} ${tx.notes} ${tx.paymentMethod} ${tx.accountId?.name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === 'date_asc') return new Date(a.date) - new Date(b.date);
      if (sortBy === 'amount_desc') return b.amount - a.amount;
      if (sortBy === 'amount_asc') return a.amount - b.amount;
      if (sortBy === 'title_asc') return a.title.localeCompare(b.title);
      return new Date(b.date) - new Date(a.date);
    });
    return sorted;
  }, [
    transactions,
    search,
    typeFilter,
    categoryFilter,
    accountFilter,
    methodFilter,
    statusFilter,
    startDate,
    endDate,
    sortBy,
  ]);

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filtered) {
      if (tx.status !== 'completed') continue;
      const amt = convertCurrency(tx.amount, tx.currency || 'USD', currency);
      if (tx.type === 'income') income += amt;
      else expense += amt;
    }
    return {
      income: Number(income.toFixed(2)),
      expense: Number(expense.toFixed(2)),
      net: Number((income - expense).toFixed(2)),
    };
  }, [filtered, currency]);

  const resetFilters = () => {
    setSearch('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setAccountFilter('all');
    setMethodFilter('all');
    setStatusFilter('all');
    setStartDate('');
    setEndDate('');
    setSortBy('date_desc');
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteTransaction(deleteTarget._id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeInUp">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white">
            Transactions
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Track, filter, sort, and manage all income, expenses, and upcoming bills
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => {
              setEditingTx(null);
              setDefaultType('income');
              setModalOpen(true);
            }}
            className="ledger-btn-ghost border-emerald-400/35 text-emerald-300 hover:border-emerald-400"
          >
            <Plus className="h-4 w-4" />
            <span>Add Income</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingTx(null);
              setDefaultType('expense');
              setModalOpen(true);
            }}
            className="ledger-btn-yellow"
          >
            <Plus className="h-4 w-4 stroke-[2.75]" />
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      <div className="ledger-panel space-y-4 p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, category, description, notes..."
              className="ledger-input pl-10"
            />
          </div>

          <select
            aria-label="Filter by type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="ledger-input"
          >
            <option value="all" className="bg-[#0b112b]">
              All Types
            </option>
            <option value="income" className="bg-[#0b112b]">
              Income Only
            </option>
            <option value="expense" className="bg-[#0b112b]">
              Expense Only
            </option>
          </select>

          <select
            aria-label="Sort transactions"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="ledger-input"
          >
            <option value="date_desc" className="bg-[#0b112b]">
              Sort: Newest First
            </option>
            <option value="date_asc" className="bg-[#0b112b]">
              Sort: Oldest First
            </option>
            <option value="amount_desc" className="bg-[#0b112b]">
              Sort: Highest Amount
            </option>
            <option value="amount_asc" className="bg-[#0b112b]">
              Sort: Lowest Amount
            </option>
            <option value="title_asc" className="bg-[#0b112b]">
              Sort: Title (A-Z)
            </option>
          </select>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="ledger-input text-xs"
          >
            <option value="all" className="bg-[#0b112b]">
              All Categories
            </option>
            {allCategories.map((c) => (
              <option key={c} value={c} className="bg-[#0b112b]">
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by account"
            value={accountFilter}
            onChange={(e) => setAccountFilter(e.target.value)}
            className="ledger-input text-xs"
          >
            <option value="all" className="bg-[#0b112b]">
              All Accounts
            </option>
            {accounts.map((a) => (
              <option key={a._id} value={a._id} className="bg-[#0b112b]">
                {a.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by payment method"
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="ledger-input text-xs"
          >
            <option value="all" className="bg-[#0b112b]">
              All Methods
            </option>
            {PAYMENT_METHODS.map((m) => (
              <option key={m} value={m} className="bg-[#0b112b]">
                {m}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="ledger-input text-xs"
          >
            <option value="all" className="bg-[#0b112b]">
              All Status
            </option>
            <option value="completed" className="bg-[#0b112b]">
              Completed
            </option>
            <option value="upcoming" className="bg-[#0b112b]">
              Upcoming Bills
            </option>
          </select>

          <input
            type="date"
            aria-label="Start date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="ledger-input font-mono text-xs"
          />

          <div className="flex gap-2">
            <input
              type="date"
              aria-label="End date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="ledger-input font-mono text-xs"
            />
            <button
              type="button"
              onClick={resetFilters}
              title="Reset Filters"
              className="ledger-btn-ghost shrink-0 px-3"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Summary Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-indigo-400/15 pt-3 text-xs">
          <span className="text-slate-400">
            Showing <strong className="text-white">{filtered.length}</strong>{' '}
            transaction{filtered.length === 1 ? '' : 's'}
          </span>
          <div className="flex flex-wrap gap-4 font-mono font-bold">
            <span className="text-emerald-400">
              Inflow: +{formatCurrency(totals.income, currency)}
            </span>
            <span className="text-rose-400">
              Outflow: -{formatCurrency(totals.expense, currency)}
            </span>
            <span className="text-yellow-300">
              Net: {formatCurrency(totals.net, currency)}
            </span>
          </div>
        </div>
      </div>

      {/* Transactions List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title={
            transactions.length === 0
              ? 'No Transactions Yet'
              : 'No Matching Transactions'
          }
          description={
            transactions.length === 0
              ? 'Log your income or expenses to automatically update your account balances and financial insights.'
              : 'Try clearing or adjusting your search query and filters.'
          }
          actionLabel={
            transactions.length === 0 ? '+ Add Transaction' : 'Reset Filters'
          }
          onAction={
            transactions.length === 0
              ? () => {
                  setEditingTx(null);
                  setDefaultType('expense');
                  setModalOpen(true);
                }
              : resetFilters
          }
        />
      ) : (
        <div className="ledger-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-indigo-400/20 bg-[#080d24]/80 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Transaction</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Account</th>
                  <th className="px-5 py-3.5">Method</th>
                  <th className="px-5 py-3.5 text-right">Amount</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-400/10">
                {filtered.map((tx) => {
                  const converted = convertCurrency(
                    tx.amount,
                    tx.currency || 'USD',
                    currency
                  );
                  return (
                    <tr
                      key={tx._id}
                      className="transition hover:bg-indigo-950/35"
                    >
                      <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-slate-300">
                        {new Date(tx.date).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                              tx.type === 'income'
                                ? 'bg-emerald-500/15 text-emerald-400'
                                : 'bg-rose-500/15 text-rose-400'
                            }`}
                          >
                            {tx.type === 'income' ? (
                              <ArrowUpRight className="h-4 w-4" />
                            ) : (
                              <ArrowDownRight className="h-4 w-4" />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 font-semibold text-white">
                              <span>{tx.title}</span>
                              {tx.status === 'upcoming' && (
                                <span className="rounded-full border border-yellow-400/40 bg-yellow-400/15 px-2 py-0.5 text-[10px] font-bold text-yellow-300">
                                  Upcoming Bill
                                </span>
                              )}
                            </div>
                            {(tx.description || tx.notes) && (
                              <p className="max-w-xs truncate text-xs text-slate-400">
                                {tx.description || tx.notes}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <span className="rounded-lg border border-indigo-400/25 bg-[#080d24] px-2.5 py-1 text-xs font-semibold text-cyan-300">
                          {tx.category}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-300">
                        {tx.accountId?.name || 'Account'}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-400">
                        {tx.paymentMethod}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right font-mono font-bold">
                        <div
                          className={
                            tx.type === 'income'
                              ? 'text-emerald-400'
                              : 'text-rose-400'
                          }
                        >
                          {tx.type === 'income' ? '+' : '-'}
                          {formatCurrency(tx.amount, tx.currency)}
                        </div>
                        {tx.currency !== currency && (
                          <div className="text-[10px] text-slate-400">
                            ≈ {formatCurrency(converted, currency)}
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {tx.status === 'upcoming' && (
                            <button
                              type="button"
                              onClick={() => payUpcomingBill(tx._id)}
                              title="Mark as Paid"
                              className="inline-flex items-center gap-1 rounded-lg bg-yellow-400 px-2.5 py-1 text-[11px] font-extrabold text-slate-950 hover:bg-yellow-300"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Pay</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTx(tx);
                              setModalOpen(true);
                            }}
                            aria-label={`Edit ${tx.title}`}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-800/50 hover:text-yellow-300"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(tx)}
                            aria-label={`Delete ${tx.title}`}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <TransactionModal
        open={modalOpen}
        initialData={editingTx}
        defaultType={defaultType}
        onClose={() => setModalOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Transaction"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? Your account balance will automatically recalculate.`}
        confirmLabel="Delete Transaction"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
