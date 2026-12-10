import React, { useState } from 'react';
import {
  Wallet,
  Landmark,
  Banknote,
  CreditCard,
  Plus,
  Pencil,
  Trash2,
  History,
  X,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { convertCurrency, formatCurrency } from '../utils/currency';
import { apiRequest } from '../api/client';
import AccountModal from '../components/modals/AccountModal';
import ConfirmDialog from '../components/modals/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';

function getAccountTypeStyle(type) {
  switch (type) {
    case 'Savings Account':
      return {
        icon: Landmark,
        badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
        glow: 'hover:border-emerald-400/50',
      };
    case 'Cash Wallet':
      return {
        icon: Banknote,
        badge: 'bg-yellow-400/15 text-yellow-300 border-yellow-400/30',
        glow: 'hover:border-yellow-400/50',
      };
    case 'Credit Card':
      return {
        icon: CreditCard,
        badge: 'bg-pink-500/15 text-pink-300 border-pink-400/30',
        glow: 'hover:border-pink-400/50',
      };
    case 'Bank Account':
    default:
      return {
        icon: Wallet,
        badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30',
        glow: 'hover:border-cyan-400/50',
      };
  }
}

export default function AccountsPage() {
  const { accounts, currency, deleteAccount } = useFinance();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [historyModal, setHistoryModal] = useState({
    open: false,
    account: null,
    transactions: [],
    loading: false,
  });

  const totalConverted = accounts.reduce(
    (sum, acc) => sum + convertCurrency(acc.currentBalance, acc.currency, currency),
    0
  );

  const openHistory = async (account) => {
    setHistoryModal({
      open: true,
      account,
      transactions: [],
      loading: true,
    });
    try {
      const data = await apiRequest(`/api/accounts/${account._id}/transactions`);
      setHistoryModal({
        open: true,
        account: data.account,
        transactions: data.transactions || [],
        loading: false,
      });
    } catch {
      setHistoryModal((prev) => ({ ...prev, loading: false }));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAccount(deleteTarget._id);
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
            Accounts Management
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage bank accounts, savings vaults, cash wallets, and credit cards
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingAccount(null);
            setModalOpen(true);
          }}
          className="ledger-btn-yellow"
        >
          <Plus className="h-4 w-4 stroke-[2.75]" />
          <span>Add Account</span>
        </button>
      </div>

      {/* Summary Banner */}
      <div className="ledger-panel grid grid-cols-1 gap-4 p-5 sm:grid-cols-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Combined Net Balance ({currency})
          </span>
          <div className="mt-1 font-display text-2xl font-extrabold text-cyan-300">
            {formatCurrency(totalConverted, currency)}
          </div>
        </div>
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Linked Accounts
          </span>
          <div className="mt-1 font-display text-2xl font-extrabold text-white">
            {accounts.length}
          </div>
        </div>
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Active Currencies
          </span>
          <div className="mt-1 font-mono text-lg font-bold text-yellow-300">
            {accounts.length > 0
              ? Array.from(new Set(accounts.map((a) => a.currency))).join(', ')
              : currency}
          </div>
        </div>
      </div>

      {accounts.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="No Accounts Linked Yet"
          description="Create your first bank account, savings account, cash wallet, or credit card to start tracking balances and transactions."
          actionLabel="+ Add Your First Account"
          onAction={() => {
            setEditingAccount(null);
            setModalOpen(true);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {accounts.map((acc) => {
            const style = getAccountTypeStyle(acc.type);
            const Icon = style.icon;
            const convertedBal = convertCurrency(
              acc.currentBalance,
              acc.currency,
              currency
            );
            return (
              <div
                key={acc._id}
                className={`ledger-panel flex flex-col justify-between p-5 ${style.glow}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-900/60 text-cyan-300">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold text-white">
                          {acc.name}
                        </h3>
                        <p className="text-xs text-slate-400">
                          {acc.bankName || 'Personal'}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${style.badge}`}
                    >
                      {acc.type}
                    </span>
                  </div>

                  <div className="mt-5 rounded-xl border border-indigo-400/15 bg-[#080d24]/80 p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Current Balance
                    </div>
                    <div className="mt-1 font-display text-2xl font-extrabold text-white">
                      {formatCurrency(acc.currentBalance, acc.currency)}
                    </div>
                    {acc.currency !== currency && (
                      <div className="mt-0.5 font-mono text-xs text-cyan-300">
                        ≈ {formatCurrency(convertedBal, currency)}
                      </div>
                    )}
                    <div className="mt-2 flex justify-between text-[11px] text-slate-400">
                      <span>
                        Initial:{' '}
                        <span className="font-mono text-slate-300">
                          {formatCurrency(acc.initialBalance, acc.currency)}
                        </span>
                      </span>
                      <span>{acc.transactionCount || 0} txns</span>
                    </div>
                  </div>

                  {acc.description && (
                    <p className="mt-3 line-clamp-2 text-xs text-slate-400">
                      {acc.description}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-indigo-400/15 pt-4">
                  <button
                    type="button"
                    onClick={() => openHistory(acc)}
                    className="ledger-btn-ghost flex-1 py-2 text-xs"
                  >
                    <History className="h-3.5 w-3.5" />
                    <span>History</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAccount(acc);
                      setModalOpen(true);
                    }}
                    className="ledger-btn-ghost px-3 py-2 text-xs"
                    aria-label={`Edit ${acc.name}`}
                  >
                    <Pencil className="h-3.5 w-3.5 text-yellow-300" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(acc)}
                    className="ledger-btn-danger px-3 py-2 text-xs"
                    aria-label={`Delete ${acc.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AccountModal
        open={modalOpen}
        initialData={editingAccount}
        onClose={() => setModalOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Account"
        message={`Deleting "${deleteTarget?.name}" will permanently delete all transactions linked to this account. Continue?`}
        confirmLabel="Delete Account"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Account Transaction History Modal */}
      {historyModal.open && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="ledger-panel animate-fadeInUp flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden border-cyan-400/35">
            <div className="flex items-center justify-between border-b border-indigo-400/20 px-6 py-4">
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  {historyModal.account?.name} — Transaction History
                </h3>
                <p className="text-xs text-slate-400">
                  Current Balance:{' '}
                  <span className="font-mono font-bold text-cyan-300">
                    {formatCurrency(
                      historyModal.account?.currentBalance || 0,
                      historyModal.account?.currency || 'USD'
                    )}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setHistoryModal({
                    open: false,
                    account: null,
                    transactions: [],
                    loading: false,
                  })
                }
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {historyModal.loading ? (
                <p className="py-8 text-center text-xs text-cyan-300">
                  Loading account history...
                </p>
              ) : historyModal.transactions.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-400">
                  No transactions recorded for this account yet.
                </p>
              ) : (
                <div className="divide-y divide-indigo-400/15">
                  {historyModal.transactions.map((tx) => (
                    <div
                      key={tx._id}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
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
                          <div className="text-sm font-bold text-white">
                            {tx.title}
                          </div>
                          <div className="text-xs text-slate-400">
                            {tx.category} • {tx.paymentMethod} •{' '}
                            {new Date(tx.date).toLocaleDateString()}
                            {tx.status === 'upcoming' ? ' • Upcoming Bill' : ''}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`font-mono text-sm font-bold ${
                          tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {formatCurrency(tx.amount, tx.currency)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
