import React, { useEffect, useRef, useState } from 'react';
import {
  Search,
  Plus,
  Volume2,
  VolumeX,
  Bell,
  Menu,
  ChevronDown,
  User,
  LogOut,
  CheckCheck,
  Trash2,
  Zap,
  AlertTriangle,
  Sparkles,
  CalendarClock,
  CheckCircle2,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFinance } from '../../context/FinanceContext';
import { useSound } from '../../context/SoundContext';
import { useTheme } from '../../context/ThemeContext';
import { CURRENCIES, CURRENCY_META } from '../../utils/currency';

export default function Topbar({
  onOpenMobileMenu,
  onOpenQuickAdd,
  onOpenSearch,
  onNavigate,
}) {
  const { user, logout, updateProfile } = useAuth();
  const {
    currency,
    changeCurrency,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
  } = useFinance();
  const { soundEnabled, toggleSound, play } = useSound();
  const { theme, toggleTheme } = useTheme();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleToggleSound = async () => {
    toggleSound();
    if (user) {
      try {
        await updateProfile({ soundEnabled: !soundEnabled });
      } catch {
        // Ignore network error
      }
    }
  };

  const initials = (user?.fullName || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const getNotifIcon = (type) => {
    switch (type) {
      case 'overspending':
      case 'budget_limit':
        return <AlertTriangle className="h-4 w-4 text-rose-500 dark:text-rose-400" />;
      case 'upcoming_bill':
        return <CalendarClock className="h-4 w-4 text-amber-500 dark:text-amber-400" />;
      case 'goal_milestone':
        return <Sparkles className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />;
      case 'transaction_success':
        return <CheckCircle2 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />;
      default:
        return <Zap className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />;
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 px-4 py-3 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#0b0f18]/85 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Mobile menu + LEDGERLY logo & subtitle */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-700 hover:border-emerald-500/40 hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:text-white lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div
            onClick={() => onNavigate('dashboard')}
            className="cursor-pointer select-none lg:hidden"
          >
            <div className="flex items-center gap-1.5 font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
              <Zap className="h-4 w-4 fill-emerald-500 text-emerald-500" />
              <span>
                <span className="text-emerald-500 dark:text-emerald-400">LEDGER</span>LY
              </span>
            </div>
          </div>

          <div className="hidden lg:block">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Command Center
            </p>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Personal Finance & Wealth Tracker
            </p>
          </div>
        </div>

        {/* Center: Search bar with Ctrl + K */}
        <button
          type="button"
          onClick={() => {
            play('click');
            onOpenSearch();
          }}
          className="order-last flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/90 px-3.5 py-2 text-left text-sm text-slate-500 transition hover:border-emerald-500/50 hover:bg-white hover:text-slate-800 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400 dark:hover:border-emerald-400/45 dark:hover:bg-white/[0.06] dark:hover:text-slate-200 md:order-none md:max-w-sm lg:max-w-md"
        >
          <span className="flex items-center gap-2.5 truncate">
            <Search className="h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400" />
            <span className="truncate text-xs sm:text-sm">
              Search transactions, accounts, goals...
            </span>
          </span>
          <kbd className="hidden shrink-0 rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-500 dark:border-white/10 dark:bg-[#080b11] dark:text-emerald-300 sm:inline-block">
            Ctrl + K
          </kbd>
        </button>

        {/* Right: Quick Add, Theme, Sound, Currency, Notifications, Profile */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              play('click');
              onOpenQuickAdd();
            }}
            className="ledger-btn-yellow px-3.5 py-2 text-xs font-bold uppercase tracking-wider sm:px-4"
          >
            <Plus className="h-4 w-4 stroke-[2.75]" />
            <span>Quick Add</span>
          </button>

          <button
            type="button"
            onClick={() => {
              play('click');
              toggleTheme();
            }}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-600 transition hover:border-emerald-500/40 hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-emerald-400/40 dark:hover:text-white"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-600" />
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleSound}
            title={soundEnabled ? 'Mute UI Sounds' : 'Enable UI Sounds'}
            aria-label={soundEnabled ? 'Mute UI Sounds' : 'Enable UI Sounds'}
            className={`hidden rounded-xl border p-2.5 transition sm:inline-flex ${
              soundEnabled
                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 dark:text-emerald-300'
                : 'border-slate-200 bg-slate-50 text-slate-400 hover:text-slate-800 dark:border-white/10 dark:bg-white/[0.04] dark:hover:text-white'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </button>

          <select
            aria-label="Currency selector"
            value={currency}
            onChange={(e) => changeCurrency(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 font-mono text-xs font-bold text-slate-800 outline-none transition hover:border-emerald-500/50 focus:border-emerald-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-emerald-300"
          >
            {CURRENCIES.map((code) => (
              <option
                key={code}
                value={code}
                className="bg-white text-slate-900 dark:bg-[#11151f] dark:text-white"
              >
                {CURRENCY_META[code].symbol} {code}
              </option>
            ))}
          </select>

          {/* Notifications Bell */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                play('click');
                setNotifOpen((v) => !v);
                setProfileOpen(false);
              }}
              aria-label="Notifications"
              className="relative rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-700 transition hover:border-emerald-500/45 hover:text-emerald-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-emerald-400/45 dark:hover:text-emerald-300"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-extrabold text-white shadow-lg">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="ledger-panel animate-fadeInUp absolute right-0 mt-2.5 w-80 max-w-[90vw] p-0 shadow-2xl sm:w-96">
                <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-white/10">
                  <div>
                    <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                      Notifications
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {unreadCount} unread alert{unreadCount === 1 ? '' : 's'}
                    </p>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 hover:bg-emerald-500/20 dark:text-emerald-300"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      <span>Mark all read</span>
                    </button>
                  )}
                </div>

                <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto dark:divide-white/[0.06]">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-xs text-slate-400">
                      No notifications yet. Activity alerts will appear here.
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n._id}
                        onClick={() => !n.isRead && markNotificationRead(n._id)}
                        className={`flex cursor-pointer items-start gap-3 px-4 py-3 transition hover:bg-slate-50 dark:hover:bg-white/[0.04] ${
                          !n.isRead ? 'bg-emerald-500/[0.05]' : 'opacity-75'
                        }`}
                      >
                        <div className="mt-0.5 rounded-lg bg-slate-100 p-1.5 dark:bg-white/5">
                          {getNotifIcon(n.type)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-xs font-bold text-slate-900 dark:text-white">
                              {n.title}
                            </span>
                            {!n.isRead && (
                              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                            )}
                          </div>
                          <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                            {n.message}
                          </p>
                          <p className="mt-1 text-[10px] text-slate-400 dark:text-slate-500">
                            {new Date(n.createdAt).toLocaleString()}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNotification(n._id);
                          }}
                          className="rounded p-1 text-slate-400 hover:bg-rose-500/15 hover:text-rose-500"
                          aria-label="Delete notification"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                play('click');
                setProfileOpen((v) => !v);
                setNotifOpen(false);
              }}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1.5 pr-2.5 transition hover:border-emerald-500/45 dark:border-white/10 dark:bg-white/[0.04]"
            >
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.fullName}
                  className="h-7 w-7 rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 text-xs font-extrabold text-slate-950">
                  {initials}
                </div>
              )}
              <span className="hidden max-w-[100px] truncate text-xs font-semibold text-slate-700 dark:text-slate-200 sm:inline">
                {user?.fullName}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>

            {profileOpen && (
              <div className="ledger-panel animate-fadeInUp absolute right-0 mt-2.5 w-56 p-2 shadow-2xl">
                <div className="border-b border-slate-200 px-3 py-2 dark:border-white/10">
                  <div className="truncate text-xs font-bold text-slate-900 dark:text-white">
                    {user?.fullName}
                  </div>
                  <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {user?.email}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onNavigate('profile');
                  }}
                  className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/[0.06] dark:hover:text-white"
                >
                  <User className="h-4 w-4 text-emerald-500" />
                  <span>Profile & Settings</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    logout();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-rose-500 hover:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/15"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
