import React, { useEffect, useState } from 'react';
import {
  UserCircle,
  Camera,
  Lock,
  Bell,
  LogOut,
  Save,
  Volume2,
  Shield,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import { useSound } from '../context/SoundContext';
import { CURRENCIES, CURRENCY_META } from '../utils/currency';
import { apiRequest } from '../api/client';

export default function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const { changeCurrency, addToast } = useFinance();
  const { soundEnabled, setSoundEnabled, play } = useSound();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [prefCurrency, setPrefCurrency] = useState(user?.currency || 'USD');
  const [notifPrefs, setNotifPrefs] = useState({
    budgetAlerts: true,
    overspending: true,
    upcomingBills: true,
    savingsMilestones: true,
    transactions: true,
  });

  const [savingProfile, setSavingProfile] = useState(false);

  // Change password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setPhone(user.phone || '');
      setAvatar(user.avatar || '');
      setPrefCurrency(user.currency || 'USD');
      setNotifPrefs({
        budgetAlerts: user.notificationPreferences?.budgetAlerts ?? true,
        overspending: user.notificationPreferences?.overspending ?? true,
        upcomingBills: user.notificationPreferences?.upcomingBills ?? true,
        savingsMilestones:
          user.notificationPreferences?.savingsMilestones ?? true,
        transactions: user.notificationPreferences?.transactions ?? true,
      });
    }
  }, [user]);

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 800 * 1024) {
      addToast('Please select an image smaller than 800KB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAvatar(String(reader.result || ''));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile({
        fullName,
        phone,
        avatar,
        currency: prefCurrency,
        soundEnabled,
        notificationPreferences: notifPrefs,
      });
      await changeCurrency(prefCurrency);
      play('success');
      addToast('Profile and preferences saved!', 'success');
    } catch (err) {
      play('alert');
      addToast(err.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      addToast('New passwords do not match.', 'error');
      return;
    }
    setSavingPwd(true);
    try {
      const res = await apiRequest('/api/auth/password', {
        method: 'PUT',
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      play('success');
      addToast(res.message || 'Password updated!', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      play('alert');
      addToast(err.message, 'error');
    } finally {
      setSavingPwd(false);
    }
  };

  const initials = (user?.fullName || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6 animate-fadeInUp">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white">
            Profile & Account Settings
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage your personal details, currency preference, security, and alerts
          </p>
        </div>

        <button
          type="button"
          onClick={logout}
          className="ledger-btn-danger self-start"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="ledger-panel space-y-6 p-6 lg:col-span-2"
        >
          <div className="flex flex-wrap items-center gap-5 border-b border-indigo-400/20 pb-6">
            <div className="relative">
              {avatar ? (
                <img
                  src={avatar}
                  alt={fullName}
                  className="h-20 w-20 rounded-2xl border-2 border-yellow-400/60 object-cover shadow-neon"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-cyan-400/50 bg-gradient-to-br from-purple-600 to-blue-600 font-display text-2xl font-extrabold text-white">
                  {initials}
                </div>
              )}
              <label
                htmlFor="avatar-upload"
                title="Upload Profile Picture"
                className="absolute -bottom-2 -right-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-yellow-400 text-slate-950 shadow-neon transition hover:bg-yellow-300"
              >
                <Camera className="h-4 w-4" />
              </label>
              <input
                id="avatar-upload"
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </div>

            <div>
              <h2 className="font-display text-xl font-bold text-white">
                {user?.fullName}
              </h2>
              <p className="text-sm text-slate-400">{user?.email}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-bold text-cyan-300">
                  <Shield className="h-3 w-3" />
                  <span>
                    {user?.authProvider === 'google'
                      ? 'Google Authenticated'
                      : 'Local Secured Account'}
                  </span>
                </span>
                {avatar && (
                  <button
                    type="button"
                    onClick={() => setAvatar('')}
                    className="text-xs text-rose-300 hover:underline"
                  >
                    Remove photo
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="ledger-label">Full Name</label>
              <input
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="ledger-input"
              />
            </div>

            <div>
              <label className="ledger-label">Email Address</label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="ledger-input cursor-not-allowed opacity-70"
              />
            </div>

            <div>
              <label className="ledger-label">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555 234 5678"
                className="ledger-input"
              />
            </div>

            <div>
              <label className="ledger-label">Currency Preference</label>
              <select
                value={prefCurrency}
                onChange={(e) => setPrefCurrency(e.target.value)}
                className="ledger-input font-mono"
              >
                {CURRENCIES.map((code) => (
                  <option key={code} value={code} className="bg-[#0b112b]">
                    {CURRENCY_META[code].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Account Settings & Notification Preferences */}
          <div className="space-y-4 border-t border-indigo-400/20 pt-5">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-cyan-300">
              <Bell className="h-4 w-4" />
              <span>Account & Notification Preferences</span>
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-indigo-400/20 bg-[#080d24] px-3.5 py-2.5 text-xs">
                <span className="flex items-center gap-2 font-semibold text-slate-200">
                  <Volume2 className="h-4 w-4 text-yellow-400" />
                  <span>UI Sound Effects</span>
                </span>
                <input
                  type="checkbox"
                  checked={soundEnabled}
                  onChange={(e) => setSoundEnabled(e.target.checked)}
                  className="h-4 w-4 accent-yellow-400"
                />
              </label>

              {[
                { key: 'budgetAlerts', label: 'Budget Limit Alerts' },
                { key: 'overspending', label: 'Overspending Warnings' },
                { key: 'upcomingBills', label: 'Upcoming Bill Reminders' },
                { key: 'savingsMilestones', label: 'Savings Goal Milestones' },
                { key: 'transactions', label: 'Transaction Confirmations' },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-indigo-400/20 bg-[#080d24] px-3.5 py-2.5 text-xs"
                >
                  <span className="font-semibold text-slate-200">
                    {item.label}
                  </span>
                  <input
                    type="checkbox"
                    checked={notifPrefs[item.key]}
                    onChange={(e) =>
                      setNotifPrefs((prev) => ({
                        ...prev,
                        [item.key]: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-yellow-400"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="ledger-btn-yellow"
            >
              <Save className="h-4 w-4" />
              <span>{savingProfile ? 'Saving...' : 'Save Profile & Settings'}</span>
            </button>
          </div>
        </form>

        {/* Change Password Panel */}
        <form
          onSubmit={handleChangePassword}
          className="ledger-panel flex flex-col justify-between p-6"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 border-b border-indigo-400/20 pb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/20 text-purple-300">
                <Lock className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  Change Password
                </h3>
                <p className="text-xs text-slate-400">
                  Update your LEDGERLY security credentials
                </p>
              </div>
            </div>

            <div>
              <label className="ledger-label">Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder={
                  user?.authProvider === 'google'
                    ? 'Leave blank if none set yet'
                    : 'Enter current password'
                }
                className="ledger-input"
              />
            </div>

            <div>
              <label className="ledger-label">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min. 6 characters"
                className="ledger-input"
              />
            </div>

            <div>
              <label className="ledger-label">Confirm New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                className="ledger-input"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingPwd}
            className="ledger-btn-ghost mt-6 w-full border-yellow-400/35 text-yellow-300 hover:border-yellow-400"
          >
            <UserCircle className="h-4 w-4" />
            <span>{savingPwd ? 'Updating...' : 'Update Password'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
