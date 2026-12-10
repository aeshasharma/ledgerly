import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SoundProvider } from './context/SoundContext';
import { FinanceProvider } from './context/FinanceContext';
import { ThemeProvider } from './context/ThemeContext';
import AuthPage from './components/auth/AuthPage';
import AppShell from './components/layout/AppShell';
import DashboardPage from './pages/DashboardPage';
import AccountsPage from './pages/AccountsPage';
import TransactionsPage from './pages/TransactionsPage';
import BudgetsGoalsPage from './pages/BudgetsGoalsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import CalendarPage from './pages/CalendarPage';
import ProfilePage from './pages/ProfilePage';
import LoadingSpinner from './components/common/LoadingSpinner';
import ToastContainer from './components/common/ToastContainer';

function LedgerlyAppContent() {
  const { user, loading } = useAuth();
  const [activePage, setActivePage] = useState('dashboard');

  if (loading) {
    return (
      <div className="ledger-bg flex min-h-screen items-center justify-center">
        <LoadingSpinner label="Initializing LEDGERLY Vault..." />
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <AppShell activePage={activePage} onNavigate={setActivePage}>
      {({ openQuickAdd }) => {
        switch (activePage) {
          case 'accounts':
            return <AccountsPage />;
          case 'transactions':
            return <TransactionsPage />;
          case 'budgets':
            return <BudgetsGoalsPage />;
          case 'analytics':
            return <AnalyticsPage onOpenQuickAdd={openQuickAdd} />;
          case 'calendar':
            return <CalendarPage />;
          case 'profile':
            return <ProfilePage />;
          case 'dashboard':
          default:
            return (
              <DashboardPage
                onNavigate={setActivePage}
                onOpenQuickAdd={openQuickAdd}
              />
            );
        }
      }}
    </AppShell>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <SoundProvider>
        <AuthProvider>
          <FinanceProvider>
            <LedgerlyAppContent />
            <ToastContainer />
          </FinanceProvider>
        </AuthProvider>
      </SoundProvider>
    </ThemeProvider>
  );
}
