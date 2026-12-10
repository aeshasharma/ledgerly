import React from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';

export default function CaptchaBox({
  question,
  answer,
  onAnswerChange,
  onRefresh,
  loading,
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3.5 dark:border-white/10 dark:bg-[#0b0f18]/90">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
          <ShieldCheck className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
          <span>Verify:</span>
          <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-sm font-bold text-emerald-700 dark:text-emerald-300">
            {loading ? '...' : `${question} =`}
          </span>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          title="Refresh CAPTCHA"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:border-emerald-500/40 hover:text-slate-900 disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-emerald-400/40 dark:hover:text-white"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      <input
        type="number"
        inputMode="numeric"
        value={answer}
        onChange={(e) => onAnswerChange(e.target.value)}
        placeholder="Enter Answer"
        required
        aria-label="Security verification answer"
        className="ledger-input mt-2.5 font-mono"
      />
    </div>
  );
}
