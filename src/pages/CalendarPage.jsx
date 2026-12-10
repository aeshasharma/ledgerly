import React, { useCallback, useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  CalendarClock,
  CheckCircle2,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/currency';
import TransactionModal from '../components/modals/TransactionModal';
import LoadingSpinner from '../components/common/LoadingSpinner';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarPage() {
  const { currency, selectedMonth, setSelectedMonth, transactions, payUpcomingBill } =
    useFinance();

  const [calendarData, setCalendarData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDayKey, setSelectedDayKey] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [txModalOpen, setTxModalOpen] = useState(false);

  const loadCalendar = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest(
        `/api/analytics/calendar?month=${encodeURIComponent(selectedMonth)}&currency=${encodeURIComponent(currency)}`
      );
      setCalendarData(res);
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, currency]);

  useEffect(() => {
    loadCalendar();
  }, [loadCalendar, transactions]);

  const [year, mon] = selectedMonth.split('-').map(Number);
  const firstWeekday = new Date(Date.UTC(year, mon - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, mon, 0)).getUTCDate();

  const shiftMonth = (delta) => {
    const d = new Date(Date.UTC(year, mon - 1 + delta, 1));
    const nextStr = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    setSelectedMonth(nextStr);
    setSelectedDayKey(`${nextStr}-01`);
  };

  const goToday = () => {
    const now = new Date();
    const curMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    setSelectedMonth(curMonth);
    setSelectedDayKey(now.toISOString().slice(0, 10));
  };

  const cells = [];
  for (let i = 0; i < firstWeekday; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const key = `${selectedMonth}-${String(day).padStart(2, '0')}`;
    cells.push({ day, key });
  }

  const daysMap = calendarData?.days || {};
  const summary = calendarData?.summary || {
    monthIncome: 0,
    monthExpense: 0,
    netActivity: 0,
    upcomingBillsCount: 0,
    upcomingBillsTotal: 0,
  };
  const activeDay = daysMap[selectedDayKey] || {
    date: selectedDayKey,
    income: 0,
    expense: 0,
    upcoming: 0,
    transactions: [],
  };

  const monthTitle = new Date(Date.UTC(year, mon - 1, 1)).toLocaleDateString(
    'en-US',
    { month: 'long', year: 'numeric', timeZone: 'UTC' }
  );

  return (
    <div className="space-y-6 animate-fadeInUp">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white">
            Financial Calendar
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Click any date to inspect daily cash activity and upcoming bill payments
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            className="ledger-btn-ghost p-2"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[145px] text-center font-display text-base font-bold text-yellow-300">
            {monthTitle}
          </span>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            className="ledger-btn-ghost p-2"
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button type="button" onClick={goToday} className="ledger-btn-ghost text-xs">
            Today
          </button>
        </div>
      </div>

      {/* Monthly Summary Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="ledger-panel p-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Month Income
          </span>
          <div className="mt-1 font-mono text-lg font-extrabold text-emerald-400">
            +{formatCurrency(summary.monthIncome, currency)}
          </div>
        </div>
        <div className="ledger-panel p-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Month Expenses
          </span>
          <div className="mt-1 font-mono text-lg font-extrabold text-rose-400">
            -{formatCurrency(summary.monthExpense, currency)}
          </div>
        </div>
        <div className="ledger-panel p-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Net Monthly Activity
          </span>
          <div className="mt-1 font-mono text-lg font-extrabold text-cyan-300">
            {formatCurrency(summary.netActivity, currency)}
          </div>
        </div>
        <div className="ledger-panel p-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Upcoming Bills ({summary.upcomingBillsCount})
          </span>
          <div className="mt-1 font-mono text-lg font-extrabold text-yellow-300">
            {formatCurrency(summary.upcomingBillsTotal, currency)}
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading calendar activity..." />
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* Calendar Grid */}
          <div className="ledger-panel p-4 sm:p-5 xl:col-span-2">
            <div className="mb-3 grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {WEEKDAYS.map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {cells.map((cell, idx) => {
                if (!cell) {
                  return (
                    <div
                      key={`empty-${idx}`}
                      className="min-h-[76px] rounded-xl bg-[#070b1e]/35 sm:min-h-[92px]"
                    />
                  );
                }

                const dayInfo = daysMap[cell.key];
                const isSelected = selectedDayKey === cell.key;
                const isToday =
                  cell.key === new Date().toISOString().slice(0, 10);

                return (
                  <button
                    key={cell.key}
                    type="button"
                    onClick={() => setSelectedDayKey(cell.key)}
                    className={`flex min-h-[76px] flex-col justify-between rounded-xl border p-1.5 text-left transition sm:min-h-[92px] sm:p-2 ${
                      isSelected
                        ? 'border-yellow-400 bg-indigo-950/90 shadow-neon'
                        : isToday
                        ? 'border-cyan-400/60 bg-[#111a44]/80'
                        : 'border-indigo-400/15 bg-[#080d24]/80 hover:border-indigo-400/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-mono text-xs font-bold ${
                          isSelected
                            ? 'text-yellow-300'
                            : isToday
                            ? 'text-cyan-300'
                            : 'text-slate-200'
                        }`}
                      >
                        {cell.day}
                      </span>
                      {dayInfo?.transactions?.length > 0 && (
                        <span className="rounded bg-indigo-800/70 px-1 text-[9px] font-bold text-slate-200">
                          {dayInfo.transactions.length}
                        </span>
                      )}
                    </div>

                    <div className="space-y-0.5 font-mono text-[9px] font-bold sm:text-[10px]">
                      {dayInfo?.income > 0 && (
                        <div className="truncate rounded bg-emerald-500/20 px-1 text-emerald-300">
                          +{formatCurrency(dayInfo.income, currency)}
                        </div>
                      )}
                      {dayInfo?.expense > 0 && (
                        <div className="truncate rounded bg-rose-500/20 px-1 text-rose-300">
                          -{formatCurrency(dayInfo.expense, currency)}
                        </div>
                      )}
                      {dayInfo?.upcoming > 0 && (
                        <div className="truncate rounded bg-yellow-400/20 px-1 text-yellow-300">
                          Bill {formatCurrency(dayInfo.upcoming, currency)}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Day Inspector */}
          <div className="ledger-panel flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between border-b border-indigo-400/20 pb-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                    Selected Date
                  </span>
                  <h3 className="font-display text-lg font-bold text-white">
                    {new Date(`${selectedDayKey}T12:00:00Z`).toLocaleDateString(
                      'en-US',
                      {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        timeZone: 'UTC',
                      }
                    )}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setTxModalOpen(true)}
                  className="ledger-btn-yellow px-3 py-1.5 text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>

              {activeDay.transactions.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  No financial activity recorded on {selectedDayKey}. Click
                  &ldquo;+ Add&rdquo; to log a transaction or schedule a bill.
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {activeDay.transactions.map((tx) => (
                    <div
                      key={tx._id}
                      className="rounded-xl border border-indigo-400/20 bg-[#080d24] p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                              tx.status === 'upcoming'
                                ? 'bg-yellow-400/15 text-yellow-300'
                                : tx.type === 'income'
                                ? 'bg-emerald-500/15 text-emerald-400'
                                : 'bg-rose-500/15 text-rose-400'
                            }`}
                          >
                            {tx.status === 'upcoming' ? (
                              <CalendarClock className="h-4 w-4" />
                            ) : tx.type === 'income' ? (
                              <ArrowUpRight className="h-4 w-4" />
                            ) : (
                              <ArrowDownRight className="h-4 w-4" />
                            )}
                          </div>
                          <div>
                            <div className="text-xs font-bold text-white">
                              {tx.title}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {tx.category} • {tx.accountId?.name || 'Account'}
                            </div>
                          </div>
                        </div>

                        <span
                          className={`font-mono text-xs font-bold ${
                            tx.status === 'upcoming'
                              ? 'text-yellow-300'
                              : tx.type === 'income'
                              ? 'text-emerald-400'
                              : 'text-rose-400'
                          }`}
                        >
                          {tx.type === 'income' ? '+' : '-'}
                          {formatCurrency(tx.displayAmount, currency)}
                        </span>
                      </div>

                      {tx.status === 'upcoming' && (
                        <div className="mt-2 flex items-center justify-between border-t border-indigo-400/15 pt-2">
                          <span className="text-[10px] font-bold uppercase text-yellow-300">
                            Upcoming Bill Payment
                          </span>
                          <button
                            type="button"
                            onClick={() => payUpcomingBill(tx._id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-yellow-400 px-2.5 py-1 text-[10px] font-extrabold text-slate-950 hover:bg-yellow-300"
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Pay Now</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <TransactionModal
        open={txModalOpen}
        defaultDate={selectedDayKey}
        onClose={() => setTxModalOpen(false)}
      />
    </div>
  );
}
