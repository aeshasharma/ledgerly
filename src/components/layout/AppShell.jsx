import React, { useEffect, useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import QuickAddModal from '../modals/QuickAddModal';
import GlobalSearchModal from '../modals/GlobalSearchModal';

export default function AppShell({ activePage, onNavigate, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickAddState, setQuickAddState] = useState({
    open: false,
    initialTab: 'expense',
  });
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const openQuickAdd = (tab = 'expense') => {
    setQuickAddState({ open: true, initialTab: tab });
  };

  return (
    <div className="ledger-bg ledger-grid-pattern flex min-h-screen w-full text-slate-900 dark:text-slate-100">
      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenMobileMenu={() => setMobileOpen(true)}
          onOpenQuickAdd={() => openQuickAdd('expense')}
          onOpenSearch={() => setSearchOpen(true)}
          onNavigate={onNavigate}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {typeof children === 'function'
            ? children({ openQuickAdd })
            : children}
        </main>
      </div>

      <QuickAddModal
        open={quickAddState.open}
        initialTab={quickAddState.initialTab}
        onClose={() => setQuickAddState((s) => ({ ...s, open: false }))}
      />

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={onNavigate}
      />
    </div>
  );
}
