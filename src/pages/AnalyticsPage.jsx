import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Activity,
  DollarSign,
  Award,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import { apiRequest } from '../api/client';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/currency';
import { CHART_PALETTE } from '../utils/categories';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

const RANGE_OPTIONS = [
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: 'this_month', label: 'This Month' },
  { id: 'last_month', label: 'Last Month' },
  { id: 'this_year', label: 'This Year' },
  { id: 'custom', label: 'Custom Date Range' },
];

export default function AnalyticsPage({ onOpenQuickAdd }) {
  const { currency, selectedMonth, setSelectedMonth, transactions } =
    useFinance();

  const [range, setRange] = useState('this_month');
  const [customStart, setCustomStart] = useState(() => {
    const d = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  });
  const [customEnd, setCustomEnd] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        range,
        month: selectedMonth,
        currency,
      });
      if (range === 'custom') {
        params.set('startDate', customStart);
        params.set('endDate', customEnd);
      }
      const res = await apiRequest(`/api/analytics/charts?${params.toString()}`);
      setData(res);
    } finally {
      setLoading(false);
    }
  }, [range, selectedMonth, currency, customStart, customEnd]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics, transactions]);

  const summary = data?.summary || {
    totalIncome: 0,
    totalExpense: 0,
    netCashFlow: 0,
    avgDailySpend: 0,
    topCategory: 'None',
    topCategoryAmount: 0,
    savingsEfficiency: 0,
    transactionCount: 0,
  };

  const timeSeries = data?.timeSeries || [];
  const categoryBreakdown = data?.categoryBreakdown || [];

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="rounded-xl border border-indigo-400/35 bg-[#090e27]/95 p-3 text-xs shadow-2xl">
        <p className="mb-1.5 font-bold text-yellow-300">{label}</p>
        {payload.map((entry) => (
          <div
            key={entry.name}
            className="flex items-center justify-between gap-4 py-0.5"
          >
            <span style={{ color: entry.color }} className="font-semibold">
              {entry.name}:
            </span>
            <span className="font-mono font-bold text-white">
              {formatCurrency(entry.value, currency)}
            </span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fadeInUp">
      {/* Header & Filter Controls */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white">
            Financial Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Deep visual intelligence across your real transaction history
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRange(opt.id)}
              className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                range === opt.id
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-blueGlow'
                  : 'border border-indigo-400/25 bg-[#0d1433] text-slate-300 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sub-controls for Selected Month or Custom Date Range */}
      {(range === 'this_month' || range === 'custom') && (
        <div className="ledger-panel flex flex-wrap items-center gap-4 p-4">
          {range === 'this_month' && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Selected Month:
              </span>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) =>
                  e.target.value && setSelectedMonth(e.target.value)
                }
                className="ledger-input w-auto py-1.5 font-mono text-xs text-yellow-300"
              />
            </div>
          )}

          {range === 'custom' && (
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-400">From:</span>
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="ledger-input w-auto py-1.5 font-mono text-xs"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-400">To:</span>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="ledger-input w-auto py-1.5 font-mono text-xs"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Financial Performance Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="ledger-panel p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Period Income</span>
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-display text-xl font-extrabold text-emerald-400">
            {formatCurrency(summary.totalIncome, currency)}
          </div>
        </div>

        <div className="ledger-panel p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Period Expenses</span>
            <TrendingDown className="h-4 w-4 text-rose-400" />
          </div>
          <div className="mt-2 font-display text-xl font-extrabold text-rose-400">
            {formatCurrency(summary.totalExpense, currency)}
          </div>
        </div>

        <div className="ledger-panel p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Net Cash Flow</span>
            <Activity className="h-4 w-4 text-cyan-400" />
          </div>
          <div
            className={`mt-2 font-display text-xl font-extrabold ${
              summary.netCashFlow >= 0 ? 'text-cyan-300' : 'text-rose-400'
            }`}
          >
            {formatCurrency(summary.netCashFlow, currency)}
          </div>
        </div>

        <div className="ledger-panel p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Avg Daily Spend</span>
            <DollarSign className="h-4 w-4 text-yellow-400" />
          </div>
          <div className="mt-2 font-display text-xl font-extrabold text-yellow-300">
            {formatCurrency(summary.avgDailySpend, currency)}
          </div>
        </div>

        <div className="ledger-panel p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Savings Efficiency</span>
            <Award className="h-4 w-4 text-purple-400" />
          </div>
          <div className="mt-2 font-display text-xl font-extrabold text-purple-300">
            {summary.savingsEfficiency}%
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Crunching financial analytics..." />
      ) : summary.transactionCount === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No Completed Transactions in This Range"
          description="Add income or expense transactions within this time period to generate your cash flow, category breakdown, and savings growth charts."
          actionLabel="+ Add Transaction"
          onAction={() => onOpenQuickAdd('expense')}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Chart 1: Income vs Expense */}
          <div className="ledger-panel p-5">
            <h3 className="font-display text-base font-bold text-white">
              Income vs Expense
            </h3>
            <p className="mb-4 text-xs text-slate-400">
              Comparison of inflows and outflows across the selected period
            </p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={timeSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e2959" />
                  <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar
                    dataKey="income"
                    name="Income"
                    fill="#10B981"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="expense"
                    name="Expense"
                    fill="#EC4899"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Monthly Spending Chart */}
          <div className="ledger-panel p-5">
            <h3 className="font-display text-base font-bold text-white">
              Spending Trend
            </h3>
            <p className="mb-4 text-xs text-slate-400">
              Expense trajectory over the selected date range
            </p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timeSeries}>
                  <defs>
                    <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EC4899" stopOpacity={0.6} />
                      <stop offset="95%" stopColor="#EC4899" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e2959" />
                  <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="expense"
                    name="Spending"
                    stroke="#F43F5E"
                    strokeWidth={2.5}
                    fill="url(#spendGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 3: Category-wise Expense Pie Chart */}
          <div className="ledger-panel p-5">
            <h3 className="font-display text-base font-bold text-white">
              Category-Wise Expense Distribution
            </h3>
            <p className="mb-4 text-xs text-slate-400">
              Share of spending across expense categories
            </p>
            {categoryBreakdown.length === 0 ? (
              <div className="flex h-72 items-center justify-center text-xs text-slate-400">
                No expenses recorded in this period.
              </div>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryBreakdown}
                      dataKey="amount"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      innerRadius={58}
                      outerRadius={96}
                      paddingAngle={3}
                    >
                      {categoryBreakdown.map((entry, idx) => (
                        <Cell
                          key={entry.category}
                          fill={CHART_PALETTE[idx % CHART_PALETTE.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val) => formatCurrency(val, currency)}
                      contentStyle={{
                        backgroundColor: '#090e27',
                        borderColor: '#4f46e5',
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: '#fff',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Chart 4: Savings Growth Chart */}
          <div className="ledger-panel p-5">
            <h3 className="font-display text-base font-bold text-white">
              Cumulative Savings Growth
            </h3>
            <p className="mb-4 text-xs text-slate-400">
              Net cumulative wealth retained across the period
            </p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timeSeries}>
                  <defs>
                    <linearGradient id="saveGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FACC15" stopOpacity={0.55} />
                      <stop offset="95%" stopColor="#FACC15" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e2959" />
                  <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="cumulativeSavings"
                    name="Cumulative Savings"
                    stroke="#FACC15"
                    strokeWidth={2.5}
                    fill="url(#saveGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 5: Cash Flow Analysis */}
          <div className="ledger-panel p-5">
            <h3 className="font-display text-base font-bold text-white">
              Cash Flow Analysis
            </h3>
            <p className="mb-4 text-xs text-slate-400">
              Net cash flow per period interval (Inflow minus Outflow)
            </p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timeSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e2959" />
                  <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="netCashFlow"
                    name="Net Cash Flow"
                    stroke="#22D3EE"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#22D3EE' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Top Spending Categories */}
          <div className="ledger-panel p-5">
            <h3 className="font-display text-base font-bold text-white">
              Top Spending Categories
            </h3>
            <p className="mb-4 text-xs text-slate-400">
              Ranked breakdown of your highest expense drivers
            </p>
            {categoryBreakdown.length === 0 ? (
              <div className="flex h-64 items-center justify-center text-xs text-slate-400">
                No spending categories to rank yet.
              </div>
            ) : (
              <div className="space-y-3.5">
                {categoryBreakdown.slice(0, 6).map((cat, idx) => (
                  <div key={cat.category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">
                        {idx + 1}. {cat.category}
                      </span>
                      <span className="font-mono font-bold text-cyan-300">
                        {formatCurrency(cat.amount, currency)} ({cat.percentage}
                        %)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#070b1e]">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${cat.percentage}%`,
                          backgroundColor:
                            CHART_PALETTE[idx % CHART_PALETTE.length],
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
