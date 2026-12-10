import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading LEDGERLY...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-slate-300">
      <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-yellow-400/30 bg-[#10183b] shadow-neon">
        <Loader2 className="h-6 w-6 animate-spin text-yellow-400" />
      </div>
      <p className="text-sm font-medium tracking-wide text-slate-300">{label}</p>
    </div>
  );
}
