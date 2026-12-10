import React from 'react';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Sparkles,
  PlusCircle,
  Scale,
  Landmark,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  CalendarClock,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import { convertCurrency, formatCurrency } from '../utils/currency';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function DashboardPage({ onNavigate, onOpenQuickAdd }) {
  const { user } = useAuth();
  const {
    currency,
    selectedMonth,
    setSelectedMonth,
    dashboard,
    dataLoading,
    payUpcomingBill,
  } = useFinance();

  if (dataLoading && !dashboard) {
    return <LoadingSpinner label="Syncing your financial dashboard..." />;
  }

  const summary = dashboard?.summary || {
    totalBalance: 0,
    accountCount: 0,
    monthlyInflow: { total: 0, salary: 0, freelance: 0, other: 0 },
    monthlyOutflow: { total: 0, living: 0, food: 0, other: 0 },
    savingsRate: {
      percentage: 0,
      monthlySaved: 0,
      totalGoalSavings: 0,
      totalGoalTarget: 0,
      progressPct: 0,
    },
  };

  const insights = dashboard?.insights || {
    incomeRecordCount: 0,
    spendingAllocationPct: 0,
    overspentCategories: [],
    budgetCount: 0,
    accountCount: 0,
    goalsCount: 0,
  };

  const recentTransactions = dashboard?.recentTransactions || [];
  const upcomingBills = dashboard?.upcomingBills || [];
  const hasOverspending = insights.overspentCategories?.length > 0;

  return (
    <div className="space-y-8 animate-fadeInUp">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">
            Financial Overview
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Welcome back,{' '}
            <span className="bg-gradient-to-r from-emerald-500 to-teal-400 bg-clip-text text-transparent">
              {user?.fullName?.split(' ')[0] || 'Explorer'}
            </span>
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Real-time snapshot for{' '}
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
              {selectedMonth}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white/90 px-3 py-2 shadow-sm dark:border-white/10 dark:bg-[#11151f]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Month
            </span>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => e.target.value && setSelectedMonth(e.target.value)}
              aria-label="Select dashboard month"
              className="bg-transparent font-mono text-xs font-bold text-emerald-600 outline-none dark:text-emerald-300"
            />
          </div>
          <button
            type="button"
            onClick={() => onOpenQuickAdd('income')}
            className="ledger-btn-ghost text-xs"
          >
            + Add Income
          </button>
          <button
            type="button"
            onClick={() => onOpenQuickAdd('expense')}
            className="ledger-btn-yellow text-xs"
          >
            + Add Expense
          </button>
        </div>
      </div>

      {/* 4 Sleek Institutional Fintech KPI Cards */}
      <section
        aria-label="Financial Summary"
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4"
      >
        {/* Card 1: TOTAL BALANCE */}
        <div className="ledger-panel group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-1 hover:border-sky-500/40">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-500 to-indigo-500" />
          <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-sky-500/10 blur-2xl" />
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400">
                Total Balance
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold tabular-nums tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                {formatCurrency(summary.totalBalance, currency)}
              </h2>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600 dark:text-sky-400">
              <Wallet className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-slate-200/80 pt-3 text-xs font-semibold text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
            <span>Linked Accounts</span>
            <span className="rounded-full bg-sky-500/10 px-2.5 py-0.5 font-mono font-bold text-sky-600 dark:text-sky-300">
              {summary.accountCount} Account{summary.accountCount === 1 ? '' : 's'}
            </span>
          </div>
        </div>

        {/* Card 2: MONTHLY INFLOW */}
        <div className="ledger-panel group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-500/40">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-400" />
          <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-emerald-500/10 blur-2xl" />
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400">
                Monthly Inflow
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold tabular-nums tracking-tight text-emerald-600 sm:text-3xl dark:text-emerald-400">
                {formatCurrency(summary.monthlyInflow.total, currency)}
              </h2>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 space-y-1.5 border-t border-slate-200/80 pt-3 text-[11px] font-medium text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
            <div className="flex justify-between">
              <span>Salary</span>
              <span className="font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                {formatCurrency(summary.monthlyInflow.salary, currency)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Freelance</span>
              <span className="font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                {formatCurrency(summary.monthlyInflow.freelance, currency)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Other Income</span>
              <span className="font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                {formatCurrency(summary.monthlyInflow.other, currency)}
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: MONTHLY OUTFLOW */}
        <div className="ledger-panel group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-1 hover:border-rose-500/40">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-500 to-pink-500" />
          <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-rose-500/10 blur-2xl" />
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400">
                Monthly Outflow
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold tabular-nums tracking-tight text-rose-600 sm:text-3xl dark:text-rose-400">
                {formatCurrency(summary.monthlyOutflow.total, currency)}
              </h2>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/12 text-rose-600 dark:text-rose-400">
              <TrendingDown className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 space-y-1.5 border-t border-slate-200/80 pt-3 text-[11px] font-medium text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
            <div className="flex justify-between">
              <span>Living Expenses</span>
              <span className="font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                {formatCurrency(summary.monthlyOutflow.living, currency)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Food Expenses</span>
              <span className="font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                {formatCurrency(summary.monthlyOutflow.food, currency)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Other Spending</span>
              <span className="font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                {formatCurrency(summary.monthlyOutflow.other, currency)}
              </span>
            </div>
          </div>
        </div>

        {/* Card 4: SAVINGS RATE */}
        <div className="ledger-panel group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-1 hover:border-amber-500/40">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 to-orange-500" />
          <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-amber-500/10 blur-2xl" />
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400">
                Savings Rate
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold tabular-nums tracking-tight text-amber-600 sm:text-3xl dark:text-amber-400">
                {summary.savingsRate.percentage}%
              </h2>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-400">
              <PiggyBank className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 space-y-2.5 border-t border-slate-200/80 pt-3 dark:border-white/[0.08]">
            <div className="flex justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <span>Total Saved</span>
              <span className="font-mono font-bold tabular-nums text-slate-800 dark:text-slate-200">
                {formatCurrency(
                  summary.savingsRate.monthlySaved + summary.savingsRate.totalGoalSavings,
                  currency
                )}
              </span>
            </div>
            <div>
              <div className="mb-1 flex justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <span>Monthly Target Progress</span>
                <span className="font-mono text-amber-600 dark:text-amber-400">
                  {summary.savingsRate.progressPct}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-500"
                  style={{ width: `${summary.savingsRate.progressPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Smart Financial Insights */}
      <section aria-label="Smart Financial Insights">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-base font-bold tracking-tight text-slate-900 dark:text-white">
            <Sparkles className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
            <span>Smart Financial Insights</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {/* Insight 1 */}
          <div
            onClick={() => onOpenQuickAdd('income')}
            className="ledger-panel-hover group cursor-pointer p-5"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
                <PlusCircle className="h-5 w-5" />
              </div>
              <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                {insights.incomeRecordCount} Record
                {insights.incomeRecordCount === 1 ? '' : 's'}
              </span>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Record Monthly Income
              </h3>
              <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-500" />
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Log incoming paychecks or revenue to unlock savings rate analytics and
              budget tracking.
            </p>
          </div>

          {/* Insight 2 */}
          <div
            onClick={() => onNavigate('budgets')}
            className="ledger-panel-hover group cursor-pointer p-5"
          >
            <div className="flex items-center justify-between">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  hasOverspending
                    ? 'bg-rose-500/15 text-rose-500'
                    : 'bg-sky-500/12 text-sky-600 dark:text-sky-400'
                }`}
              >
                <Scale className="h-5 w-5" />
              </div>
              <span
                className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                  hasOverspending
                    ? 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300'
                    : 'border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                }`}
              >
                {insights.spendingAllocationPct}% Used
              </span>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Balanced Spending
              </h3>
              <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-500" />
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {hasOverspending
                ? `Overspending detected in ${insights.overspentCategories.join(', ')}. Review category limits.`
                : insights.budgetCount > 0
                ? 'All tracked categories are within their monthly target allocations.'
                : 'Set category spending limits to detect overspending early.'}
            </p>
          </div>

          {/* Insight 3 */}
          <div
            onClick={() => onNavigate('accounts')}
            className="ledger-panel-hover group cursor-pointer p-5"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400">
                <Landmark className="h-5 w-5" />
              </div>
              <span className="rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                {insights.accountCount} Account
                {insights.accountCount === 1 ? '' : 's'}
              </span>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Accounts Diversification
              </h3>
              <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-500" />
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Track linked bank accounts, cash wallets, and cards to keep balances
              reconciled.
            </p>
          </div>

          {/* Insight 4 */}
          <div
            onClick={() => onNavigate('budgets')}
            className="ledger-panel-hover group cursor-pointer p-5"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-400">
                <Target className="h-5 w-5" />
              </div>
              <span className="rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-700 dark:text-amber-300">
                {insights.goalsCount} Goal{insights.goalsCount === 1 ? '' : 's'}
              </span>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Savings Targets
              </h3>
              <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-500" />
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Define savings goals in Budgets & Goals to track milestone progress
              automatically.
            </p>
          </div>
        </div>
      </section>

      {/* Recent Activity & Upcoming Bills */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Transactions */}
        <div className="ledger-panel p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Recent Transactions
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400"
            >
              <span>View All</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-10 text-center dark:border-white/10 dark:bg-white/[0.02]">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                No transactions recorded yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Add an account and log your first income or expense to bring your
                dashboard to life.
              </p>
              <button
                type="button"
                onClick={() => onOpenQuickAdd('account')}
                className="ledger-btn-yellow mt-4 text-xs"
              >
                + Get Started
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
              {recentTransactions.map((tx) => {
                const displayAmt = convertCurrency(
                  tx.amount,
                  tx.currency || 'USD',
                  currency
                );
                return (
                  <div
                    key={tx._id}
                    className="flex items-center justify-between gap-3 rounded-xl px-2 py-3 transition hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          tx.type === 'income'
                            ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                            : 'bg-rose-500/12 text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {tx.type === 'income' ? (
                          <ArrowUpRight className="h-4 w-4" />
                        ) : (
                          <ArrowDownRight className="h-4 w-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-bold text-slate-900 dark:text-white">
                            {tx.title}
                          </span>
                          {tx.status === 'upcoming' && (
                            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-300">
                              Upcoming
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {tx.category} • {tx.accountId?.name || 'Account'} •{' '}
                          {new Date(tx.date).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div
                      className={`shrink-0 font-mono text-sm font-bold tabular-nums ${
                        tx.type === 'income'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatCurrency(displayAmt, currency)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Upcoming Bills */}
        <div className="ledger-panel p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
              <CalendarClock className="h-4 w-4 text-amber-500 dark:text-amber-400" />
              <span>Upcoming Bills</span>
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('calendar')}
              className="text-xs font-bold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400"
            >
              Calendar
            </button>
          </div>

          {upcomingBills.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-10 text-center dark:border-white/10 dark:bg-white/[0.02]">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                No upcoming bills scheduled
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Schedule bills when adding an expense to track due dates here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingBills.map((bill) => {
                const amt = convertCurrency(
                  bill.amount,
                  bill.currency || 'USD',
                  currency
                );
                return (
                  <div
                    key={bill._id}
                    className="rounded-xl border border-amber-500/25 bg-amber-500/[0.04] p-3.5 dark:bg-white/[0.03]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {bill.title}
                      </span>
                      <span className="font-mono text-xs font-bold tabular-nums text-amber-600 dark:text-amber-300">
                        {formatCurrency(amt, currency)}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>Due {new Date(bill.date).toLocaleDateString()}</span>
                      <button
                        type="button"
                        onClick={() => payUpcomingBill(bill._id)}
                        className="rounded-lg bg-emerald-500 px-2.5 py-1 text-[10px] font-extrabold text-slate-950 transition hover:bg-emerald-400"
                      >
                        Mark Paid
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
