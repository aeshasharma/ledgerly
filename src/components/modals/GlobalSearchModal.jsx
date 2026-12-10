import React, { useEffect, useState } from 'react';
import {
  Search,
  X,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Target,
  PiggyBank,
  Tag,
} from 'lucide-react';
import { apiRequest } from '../../api/client';
import { formatCurrency } from '../../utils/currency';

export default function GlobalSearchModal({ open, onClose, onNavigate }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({
    transactions: [],
    accounts: [],
    categories: [],
    budgets: [],
    goals: [],
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }

    const trimmed = query.trim();
    if (!trimmed) {
      setResults({
        transactions: [],
        accounts: [],
        categories: [],
        budgets: [],
        goals: [],
      });
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await apiRequest(
          `/api/search?q=${encodeURIComponent(trimmed)}`
        );
        setResults(data);
      } catch {
        // Ignore transient search errors
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query, open]);

  if (!open) return null;

  const hasAny =
    results.transactions.length > 0 ||
    results.accounts.length > 0 ||
    results.categories.length > 0 ||
    results.budgets.length > 0 ||
    results.goals.length > 0;

  const goTo = (page) => {
    onNavigate(page);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center bg-black/75 p-4 pt-16 backdrop-blur-sm">
      <div className="ledger-panel animate-fadeInUp w-full max-w-2xl overflow-hidden border-cyan-400/35 bg-[#0c1333]/98 shadow-2xl">
        <div className="flex items-center gap-3 border-b border-indigo-400/20 px-4 py-3.5">
          <Search className="h-5 w-5 text-yellow-400" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search transactions, accounts, categories, budgets, or savings goals..."
            className="w-full bg-transparent text-sm text-white placeholder-slate-400 outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4">
          {!query.trim() ? (
            <div className="py-10 text-center text-xs text-slate-400">
              Start typing to search across all your LEDGERLY transactions, accounts,
              categories, budgets, and savings goals.
            </div>
          ) : loading ? (
            <div className="py-10 text-center text-xs text-cyan-300">
              Searching your financial vault...
            </div>
          ) : !hasAny ? (
            <div className="py-10 text-center text-xs text-slate-400">
              No matches found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div className="space-y-5">
              {results.transactions.length > 0 && (
                <div>
                  <h5 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Transactions
                  </h5>
                  <div className="space-y-1.5">
                    {results.transactions.map((tx) => (
                      <button
                        key={tx._id}
                        type="button"
                        onClick={() => goTo('transactions')}
                        className="flex w-full items-center justify-between rounded-xl border border-indigo-400/15 bg-[#080d24] px-3.5 py-2.5 text-left transition hover:border-cyan-400/40"
                      >
                        <div className="flex items-center gap-2.5">
                          {tx.type === 'income' ? (
                            <ArrowUpRight className="h-4 w-4 text-emerald-400" />
                          ) : (
                            <ArrowDownRight className="h-4 w-4 text-rose-400" />
                          )}
                          <div>
                            <div className="text-xs font-bold text-white">
                              {tx.title}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {tx.category} •{' '}
                              {new Date(tx.date).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`font-mono text-xs font-bold ${
                            tx.type === 'income'
                              ? 'text-emerald-400'
                              : 'text-rose-400'
                          }`}
                        >
                          {tx.type === 'income' ? '+' : '-'}
                          {formatCurrency(tx.amount, tx.currency)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.accounts.length > 0 && (
                <div>
                  <h5 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Accounts
                  </h5>
                  <div className="space-y-1.5">
                    {results.accounts.map((acc) => (
                      <button
                        key={acc._id}
                        type="button"
                        onClick={() => goTo('accounts')}
                        className="flex w-full items-center justify-between rounded-xl border border-indigo-400/15 bg-[#080d24] px-3.5 py-2.5 text-left transition hover:border-cyan-400/40"
                      >
                        <div className="flex items-center gap-2.5">
                          <Wallet className="h-4 w-4 text-cyan-400" />
                          <div>
                            <div className="text-xs font-bold text-white">
                              {acc.name}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {acc.type}
                              {acc.bankName ? ` • ${acc.bankName}` : ''}
                            </div>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-bold text-cyan-300">
                          {formatCurrency(acc.currentBalance, acc.currency)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.categories.length > 0 && (
                <div>
                  <h5 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Categories
                  </h5>
                  <div className="flex flex-wrap gap-2">
                    {results.categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => goTo('transactions')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/25 bg-[#080d24] px-3 py-1.5 text-xs font-semibold text-yellow-300 hover:border-yellow-400/50"
                      >
                        <Tag className="h-3.5 w-3.5" />
                        <span>{cat}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.budgets.length > 0 && (
                <div>
                  <h5 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Budgets
                  </h5>
                  <div className="space-y-1.5">
                    {results.budgets.map((b) => (
                      <button
                        key={b._id}
                        type="button"
                        onClick={() => goTo('budgets')}
                        className="flex w-full items-center justify-between rounded-xl border border-indigo-400/15 bg-[#080d24] px-3.5 py-2.5 text-left transition hover:border-cyan-400/40"
                      >
                        <div className="flex items-center gap-2.5">
                          <Target className="h-4 w-4 text-purple-400" />
                          <div>
                            <div className="text-xs font-bold text-white">
                              {b.category} Budget
                            </div>
                            <div className="text-[11px] text-slate-400">
                              Month: {b.month}
                            </div>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-bold text-purple-300">
                          Limit: {formatCurrency(b.limitAmount, b.currency)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.goals.length > 0 && (
                <div>
                  <h5 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Savings Goals
                  </h5>
                  <div className="space-y-1.5">
                    {results.goals.map((g) => (
                      <button
                        key={g._id}
                        type="button"
                        onClick={() => goTo('budgets')}
                        className="flex w-full items-center justify-between rounded-xl border border-indigo-400/15 bg-[#080d24] px-3.5 py-2.5 text-left transition hover:border-cyan-400/40"
                      >
                        <div className="flex items-center gap-2.5">
                          <PiggyBank className="h-4 w-4 text-yellow-400" />
                          <div>
                            <div className="text-xs font-bold text-white">
                              {g.title}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              Target Date:{' '}
                              {new Date(g.targetDate).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-bold text-yellow-300">
                          {formatCurrency(g.savedAmount, g.currency)} /{' '}
                          {formatCurrency(g.targetAmount, g.currency)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
