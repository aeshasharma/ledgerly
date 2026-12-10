import React, { useState } from 'react';
import {
  Target,
  PiggyBank,
  Plus,
  Pencil,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Coins,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/currency';
import BudgetModal from '../components/modals/BudgetModal';
import GoalModal from '../components/modals/GoalModal';
import ConfirmDialog from '../components/modals/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';

export default function BudgetsGoalsPage() {
  const {
    budgets,
    goals,
    selectedMonth,
    setSelectedMonth,
    deleteBudget,
    deleteGoal,
    contributeToGoal,
  } = useFinance();

  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);

  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);

  const [depositGoal, setDepositGoal] = useState(null);
  const [depositAmount, setDepositAmount] = useState('');
  const [depositSubmitting, setDepositSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.kind === 'budget') {
        await deleteBudget(deleteTarget.item._id);
      } else {
        await deleteGoal(deleteTarget.item._id);
      }
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleDepositSubmit = async (e) => {
    e.preventDefault();
    if (!depositGoal) return;
    setDepositSubmitting(true);
    try {
      await contributeToGoal(depositGoal._id, Number(depositAmount));
      setDepositGoal(null);
      setDepositAmount('');
    } finally {
      setDepositSubmitting(false);
    }
  };

  return (
    <div className="space-y-10 animate-fadeInUp">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white">
            Budgets & Savings Goals
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Control category spending limits and track milestones toward your goals
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-indigo-400/25 bg-[#0d1433] px-3 py-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Budget Month
            </span>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => e.target.value && setSelectedMonth(e.target.value)}
              className="bg-transparent font-mono text-xs font-bold text-yellow-300 outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingBudget(null);
              setBudgetModalOpen(true);
            }}
            className="ledger-btn-ghost"
          >
            <Plus className="h-4 w-4" />
            <span>New Budget</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingGoal(null);
              setGoalModalOpen(true);
            }}
            className="ledger-btn-yellow"
          >
            <Plus className="h-4 w-4 stroke-[2.75]" />
            <span>New Savings Goal</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: MONTHLY BUDGETS */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-cyan-300">
            <Target className="h-5 w-5" />
            <span>Monthly Budgets ({selectedMonth})</span>
          </h2>
        </div>

        {budgets.length === 0 ? (
          <EmptyState
            icon={Target}
            title={`No Budgets Set for ${selectedMonth}`}
            description="Create category-wise monthly spending limits to monitor your expenses and receive instant overspending alerts."
            actionLabel="+ Create Monthly Budget"
            onAction={() => {
              setEditingBudget(null);
              setBudgetModalOpen(true);
            }}
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {budgets.map((b) => {
              const barPct = Math.min(100, b.percentage || 0);
              const isOver = b.isOverspending;
              const isNear = !isOver && b.percentage >= 80;

              return (
                <div
                  key={b._id}
                  className={`ledger-panel p-5 ${
                    isOver
                      ? 'border-rose-500/60 shadow-[0_0_24px_rgba(244,63,94,0.2)]'
                      : isNear
                      ? 'border-yellow-400/50'
                      : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-base font-bold text-white">
                        {b.category}
                      </h3>
                      <p className="text-xs text-slate-400">Month: {b.month}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingBudget(b);
                          setBudgetModalOpen(true);
                        }}
                        aria-label={`Edit ${b.category} budget`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-800/50 hover:text-yellow-300"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({ kind: 'budget', item: b })
                        }
                        aria-label={`Delete ${b.category} budget`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {isOver && (
                    <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/45 bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-200">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                      <span>
                        Overspending Alert! Exceeded by{' '}
                        {formatCurrency(Math.abs(b.remainingAmount), b.currency)}
                      </span>
                    </div>
                  )}

                  {isNear && (
                    <div className="mt-3 flex items-center gap-2 rounded-xl border border-yellow-400/40 bg-yellow-400/10 px-3 py-2 text-xs font-semibold text-yellow-200">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-yellow-400" />
                      <span>Approaching limit ({b.percentage}% used)</span>
                    </div>
                  )}

                  <div className="mt-4 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Spent vs Limit</span>
                      <span className="font-mono font-bold text-white">
                        {formatCurrency(b.spentAmount, b.currency)} /{' '}
                        {formatCurrency(b.limitAmount, b.currency)}
                      </span>
                    </div>

                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#070b1e]">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isOver
                            ? 'bg-gradient-to-r from-rose-500 to-pink-500'
                            : isNear
                            ? 'bg-gradient-to-r from-yellow-400 to-amber-500'
                            : 'bg-gradient-to-r from-emerald-400 to-cyan-400'
                        }`}
                        style={{ width: `${barPct}%` }}
                      />
                    </div>

                    <div className="flex justify-between text-xs font-semibold">
                      <span
                        className={
                          isOver ? 'text-rose-400' : 'text-emerald-400'
                        }
                      >
                        {isOver
                          ? `Over by ${formatCurrency(
                              Math.abs(b.remainingAmount),
                              b.currency
                            )}`
                          : `${formatCurrency(
                              b.remainingAmount,
                              b.currency
                            )} remaining`}
                      </span>
                      <span className="font-mono text-slate-300">
                        {b.percentage}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION 2: SAVINGS GOALS */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-yellow-300">
            <PiggyBank className="h-5 w-5" />
            <span>Savings Goals</span>
          </h2>
        </div>

        {goals.length === 0 ? (
          <EmptyState
            icon={PiggyBank}
            title="No Savings Goals Created Yet"
            description="Set a target like 'Buy a Laptop' or 'Emergency Fund' to track completion percentages and unlock savings milestones."
            actionLabel="+ Create Savings Goal"
            onAction={() => {
              setEditingGoal(null);
              setGoalModalOpen(true);
            }}
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {goals.map((g) => {
              const pct = g.percentage ?? 0;
              return (
                <div key={g._id} className="ledger-panel-hover flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="rounded-full border border-purple-400/30 bg-purple-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-purple-200">
                          {g.category || 'Goal'}
                        </span>
                        <h3 className="mt-2 font-display text-lg font-bold text-white">
                          {g.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingGoal(g);
                            setGoalModalOpen(true);
                          }}
                          aria-label={`Edit ${g.title}`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-800/50 hover:text-yellow-300"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({ kind: 'goal', item: g })
                          }
                          aria-label={`Delete ${g.title}`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-indigo-400/15 bg-[#080d24] p-3 text-xs">
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-slate-400">
                          Saved
                        </div>
                        <div className="mt-0.5 font-mono text-sm font-bold text-emerald-400">
                          {formatCurrency(g.savedAmount, g.currency)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-slate-400">
                          Target
                        </div>
                        <div className="mt-0.5 font-mono text-sm font-bold text-yellow-300">
                          {formatCurrency(g.targetAmount, g.currency)}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-300">
                          Progress
                        </span>
                        <span className="font-mono font-bold text-yellow-300">
                          {pct}%
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#070b1e]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-yellow-400 via-amber-300 to-emerald-400 transition-all duration-500"
                          style={{ width: `${Math.min(100, pct)}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>
                          Target Date:{' '}
                          {new Date(g.targetDate).toLocaleDateString()}
                        </span>
                        <span>
                          {g.isCompleted ? (
                            <span className="inline-flex items-center gap-1 font-bold text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                            </span>
                          ) : (
                            `${formatCurrency(g.remainingAmount, g.currency)} left`
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  {!g.isCompleted && (
                    <button
                      type="button"
                      onClick={() => {
                        setDepositGoal(g);
                        setDepositAmount('');
                      }}
                      className="ledger-btn-ghost mt-5 w-full border-yellow-400/30 text-xs text-yellow-300 hover:border-yellow-400"
                    >
                      <Coins className="h-4 w-4" />
                      <span>Add Savings Contribution</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <BudgetModal
        open={budgetModalOpen}
        initialData={editingBudget}
        onClose={() => setBudgetModalOpen(false)}
      />

      <GoalModal
        open={goalModalOpen}
        initialData={editingGoal}
        onClose={() => setGoalModalOpen(false)}
      />

      {/* Contribute to Goal Modal */}
      {depositGoal && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="ledger-panel animate-fadeInUp w-full max-w-sm border-yellow-400/35 p-6">
            <h3 className="font-display text-lg font-bold text-white">
              Add Savings to &ldquo;{depositGoal.title}&rdquo;
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Remaining needed:{' '}
              <span className="font-mono font-bold text-yellow-300">
                {formatCurrency(depositGoal.remainingAmount, depositGoal.currency)}
              </span>
            </p>
            <form onSubmit={handleDepositSubmit} className="mt-4 space-y-4">
              <div>
                <label className="ledger-label">
                  Contribution Amount ({depositGoal.currency})
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  autoFocus
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  placeholder="100"
                  className="ledger-input font-mono"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDepositGoal(null)}
                  className="ledger-btn-ghost"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={depositSubmitting}
                  className="ledger-btn-yellow"
                >
                  {depositSubmitting ? 'Adding...' : 'Add Savings'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={
          deleteTarget?.kind === 'budget'
            ? 'Delete Monthly Budget'
            : 'Delete Savings Goal'
        }
        message={
          deleteTarget?.kind === 'budget'
            ? `Delete the ${deleteTarget?.item?.category} budget for ${deleteTarget?.item?.month}?`
            : `Delete savings goal "${deleteTarget?.item?.title}"?`
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
