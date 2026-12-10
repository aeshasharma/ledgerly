import React from 'react';
import {
  LayoutDashboard,
  Wallet,
  ArrowLeftRight,
  Target,
  BarChart3,
  CalendarDays,
  UserCircle,
  Zap,
  X,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSound } from '../../context/SoundContext';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, section: 'Overview' },
  { id: 'accounts', label: 'Accounts', icon: Wallet, section: 'Overview' },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight, section: 'Manage' },
  { id: 'budgets', label: 'Budgets & Goals', icon: Target, section: 'Manage' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, section: 'Insights' },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays, section: 'Insights' },
  { id: 'profile', label: 'Profile', icon: UserCircle, section: 'Account' },
];

export default function Sidebar({
  activePage,
  onNavigate,
  mobileOpen,
  onCloseMobile,
}) {
  const { user, logout } = useAuth();
  const { play } = useSound();

  const handleSelect = (id) => {
    play('click');
    onNavigate(id);
    onCloseMobile();
  };

  const initials = (user?.fullName || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const sections = ['Overview', 'Manage', 'Insights', 'Account'];

  const sidebarContent = (
    <div className="flex h-full flex-col border-r border-slate-200/90 bg-white/95 px-4 py-5 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#0b0f18]/95">
      {/* Brand */}
      <div className="mb-7 flex items-center justify-between px-2">
        <div
          onClick={() => handleSelect('dashboard')}
          className="flex cursor-pointer items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-400 text-slate-950 shadow-neon">
            <Zap className="h-5 w-5 fill-slate-950" />
          </div>
          <div>
            <div className="font-display text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              <span className="text-emerald-500 dark:text-emerald-400">LEDGER</span>LY
            </div>
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
              Wealth OS
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Grouped Navigation Links */}
      <nav className="flex-1 space-y-5 overflow-y-auto pr-1" aria-label="Main navigation">
        {sections.map((section) => {
          const items = NAV_ITEMS.filter((item) => item.section === section);
          return (
            <div key={section}>
              <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                {section}
              </p>
              <div className="space-y-1">
                {items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-all duration-200 ${
                        isActive
                          ? 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-white/[0.05] dark:hover:text-slate-100'
                      }`}
                    >
                      {isActive && (
                        <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-emerald-500 dark:bg-emerald-400" />
                      )}
                      <Icon
                        className={`h-[18px] w-[18px] transition-transform duration-200 group-hover:scale-105 ${
                          isActive
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-400 group-hover:text-slate-700 dark:text-slate-500 dark:group-hover:text-slate-200'
                        }`}
                      />
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Footer User Strip */}
      <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/90 p-3.5 dark:border-white/[0.08] dark:bg-white/[0.03]">
        <div className="flex items-center gap-2.5">
          {user?.avatar ? (
            <img
              src={user.avatar}
              alt={user.fullName}
              className="h-9 w-9 rounded-xl object-cover"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-xs font-extrabold text-slate-950">
              {initials}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-bold text-slate-900 dark:text-white">
              {user?.fullName}
            </div>
            <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
              {user?.email}
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Sign Out"
            aria-label="Sign Out"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-500 dark:hover:text-rose-300"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-72 max-w-[85vw]">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
}
