import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { apiRequest } from '../api/client';
import { useAuth } from './AuthContext';
import { useSound } from './SoundContext';

const FinanceContext = createContext(null);

export function getCurrentMonthStr() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function FinanceProvider({ children }) {
  const { user, updateProfile } = useAuth();
  const { play, setSoundEnabled } = useSound();

  const [currency, setCurrencyState] = useState('USD');
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthStr);

  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [goals, setGoals] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [dashboard, setDashboard] = useState(null);
  const [dataLoading, setDataLoading] = useState(false);

  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    if (user) {
      setCurrencyState(user.currency || 'USD');
      if (typeof user.soundEnabled === 'boolean') {
        setSoundEnabled(user.soundEnabled);
      }
    }
  }, [user, setSoundEnabled]);

  const refreshAll = useCallback(
    async (overrideMonth = null, overrideCurrency = null) => {
      if (!user) return;
      const monthToUse = overrideMonth || selectedMonth;
      const currToUse = overrideCurrency || currency;
      setDataLoading(true);
      try {
        const [dashRes, accRes, txRes, budRes, goalRes, notifRes] =
          await Promise.all([
            apiRequest(
              `/api/analytics/dashboard?month=${encodeURIComponent(monthToUse)}&currency=${encodeURIComponent(currToUse)}`
            ),
            apiRequest('/api/accounts'),
            apiRequest('/api/transactions'),
            apiRequest(`/api/budgets?month=${encodeURIComponent(monthToUse)}`),
            apiRequest('/api/goals'),
            apiRequest('/api/notifications'),
          ]);

        setDashboard(dashRes);
        setAccounts(accRes.accounts || []);
        setTransactions(txRes.transactions || []);
        setBudgets(budRes.budgets || []);
        setGoals(goalRes.goals || []);
        setNotifications(notifRes.notifications || []);
        setUnreadCount(notifRes.unreadCount || 0);
      } catch (err) {
        addToast(err.message || 'Failed to sync financial data', 'error');
      } finally {
        setDataLoading(false);
      }
    },
    [user, selectedMonth, currency, addToast]
  );

  useEffect(() => {
    if (user) {
      refreshAll();
    } else {
      setDashboard(null);
      setAccounts([]);
      setTransactions([]);
      setBudgets([]);
      setGoals([]);
      setNotifications([]);
      setUnreadCount(0);
    }
  }, [user, selectedMonth, currency, refreshAll]);

  const changeCurrency = async (nextCurrency) => {
    setCurrencyState(nextCurrency);
    play('click');
    if (user) {
      try {
        await updateProfile({ currency: nextCurrency });
      } catch {
        // Keep local UI state updated even if profile sync hits transient issue
      }
    }
  };

  // Account operations
  const createAccount = async (payload) => {
    const res = await apiRequest('/api/accounts', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    play('success');
    addToast(`Account "${res.account.name}" created`, 'success');
    await refreshAll();
    return res.account;
  };

  const updateAccount = async (id, payload) => {
    const res = await apiRequest(`/api/accounts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    play('success');
    addToast(`Account "${res.account.name}" updated`, 'success');
    await refreshAll();
    return res.account;
  };

  const deleteAccount = async (id) => {
    await apiRequest(`/api/accounts/${id}`, { method: 'DELETE' });
    play('expense');
    addToast('Account deleted', 'info');
    await refreshAll();
  };

  // Transaction operations
  const createTransaction = async (payload) => {
    const res = await apiRequest('/api/transactions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    play(payload.type === 'income' ? 'income' : 'expense');
    addToast(
      `${payload.type === 'income' ? 'Income' : 'Expense'} "${res.transaction.title}" recorded`,
      'success'
    );
    await refreshAll();
    return res.transaction;
  };

  const updateTransaction = async (id, payload) => {
    const res = await apiRequest(`/api/transactions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    play('success');
    addToast('Transaction updated', 'success');
    await refreshAll();
    return res.transaction;
  };

  const payUpcomingBill = async (id) => {
    const res = await apiRequest(`/api/transactions/${id}/pay`, {
      method: 'POST',
    });
    play('expense');
    addToast(`Bill "${res.transaction.title}" paid`, 'success');
    await refreshAll();
    return res.transaction;
  };

  const deleteTransaction = async (id) => {
    await apiRequest(`/api/transactions/${id}`, { method: 'DELETE' });
    play('click');
    addToast('Transaction deleted and balance recalculated', 'info');
    await refreshAll();
  };

  // Budget operations
  const createBudget = async (payload) => {
    const res = await apiRequest('/api/budgets', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    play('success');
    addToast(`Budget created for ${res.budget.category}`, 'success');
    await refreshAll();
    return res.budget;
  };

  const updateBudget = async (id, payload) => {
    const res = await apiRequest(`/api/budgets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    play('success');
    addToast('Budget updated', 'success');
    await refreshAll();
    return res.budget;
  };

  const deleteBudget = async (id) => {
    await apiRequest(`/api/budgets/${id}`, { method: 'DELETE' });
    play('click');
    addToast('Budget removed', 'info');
    await refreshAll();
  };

  // Savings Goal operations
  const createGoal = async (payload) => {
    const res = await apiRequest('/api/goals', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    play('income');
    addToast(`Savings goal "${res.goal.title}" created`, 'success');
    await refreshAll();
    return res.goal;
  };

  const updateGoal = async (id, payload) => {
    const res = await apiRequest(`/api/goals/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    play('success');
    addToast('Savings goal updated', 'success');
    await refreshAll();
    return res.goal;
  };

  const contributeToGoal = async (id, amount) => {
    const res = await apiRequest(`/api/goals/${id}/contribute`, {
      method: 'POST',
      body: JSON.stringify({ amount }),
    });
    play('income');
    addToast(`Added savings toward "${res.goal.title}"`, 'success');
    await refreshAll();
    return res.goal;
  };

  const deleteGoal = async (id) => {
    await apiRequest(`/api/goals/${id}`, { method: 'DELETE' });
    play('click');
    addToast('Savings goal deleted', 'info');
    await refreshAll();
  };

  // Notification operations
  const markNotificationRead = async (id) => {
    await apiRequest(`/api/notifications/${id}/read`, { method: 'PUT' });
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  const markAllNotificationsRead = async () => {
    await apiRequest('/api/notifications/read-all', { method: 'PUT' });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  const deleteNotification = async (id) => {
    await apiRequest(`/api/notifications/${id}`, { method: 'DELETE' });
    setNotifications((prev) => {
      const target = prev.find((n) => n._id === id);
      if (target && !target.isRead) {
        setUnreadCount((c) => Math.max(0, c - 1));
      }
      return prev.filter((n) => n._id !== id);
    });
  };

  return (
    <FinanceContext.Provider
      value={{
        currency,
        changeCurrency,
        selectedMonth,
        setSelectedMonth,
        dashboard,
        accounts,
        transactions,
        budgets,
        goals,
        notifications,
        unreadCount,
        dataLoading,
        toasts,
        addToast,
        dismissToast,
        refreshAll,
        createAccount,
        updateAccount,
        deleteAccount,
        createTransaction,
        updateTransaction,
        payUpcomingBill,
        deleteTransaction,
        createBudget,
        updateBudget,
        deleteBudget,
        createGoal,
        updateGoal,
        contributeToGoal,
        deleteGoal,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  return useContext(FinanceContext);
}
