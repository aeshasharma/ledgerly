import React from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useFinance();

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex max-w-sm flex-col gap-2.5">
      {toasts.map((t) => {
        const isErr = t.type === 'error';
        const isInfo = t.type === 'info';
        return (
          <div
            key={t.id}
            className={`animate-fadeInUp flex items-center gap-3 rounded-xl border px-4 py-3 shadow-2xl backdrop-blur-xl ${
              isErr
                ? 'border-rose-500/45 bg-rose-50/95 text-rose-900 dark:bg-[#1f0c14]/95 dark:text-rose-100'
                : isInfo
                ? 'border-sky-500/40 bg-sky-50/95 text-sky-900 dark:bg-[#0c1829]/95 dark:text-sky-100'
                : 'border-emerald-500/40 bg-emerald-50/95 text-emerald-950 dark:bg-[#091d17]/95 dark:text-emerald-100'
            }`}
          >
            {isErr ? (
              <AlertTriangle className="h-5 w-5 shrink-0 text-rose-500 dark:text-rose-400" />
            ) : isInfo ? (
              <Info className="h-5 w-5 shrink-0 text-sky-500 dark:text-sky-400" />
            ) : (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500 dark:text-emerald-400" />
            )}
            <span className="text-sm font-medium">{t.message}</span>
            <button
              onClick={() => dismissToast(t.id)}
              className="ml-auto rounded-lg p-1 text-slate-400 hover:bg-black/5 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white"
              aria-label="Close notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
