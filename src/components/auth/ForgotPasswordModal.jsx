import React, { useState } from 'react';
import { KeyRound, Mail, X, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { apiRequest } from '../../api/client';

export default function ForgotPasswordModal({ open, onClose }) {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [devCodeHint, setDevCodeHint] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!open) return null;

  const resetAndClose = () => {
    setStep(1);
    setError('');
    setSuccessMsg('');
    setDevCodeHint('');
    setCode('');
    setNewPassword('');
    setConfirmPassword('');
    onClose();
  };

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      if (res.devResetCode) {
        setDevCodeHint(res.devResetCode);
      }
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiRequest('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          email,
          code,
          newPassword,
          confirmPassword,
        }),
      });
      setSuccessMsg(res.message);
      setStep(3);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="ledger-panel animate-fadeInUp w-full max-w-md border-yellow-400/30 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-400/15 text-yellow-400">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                Reset Password
              </h3>
              <p className="text-xs text-slate-400">
                Recover access to your LEDGERLY account
              </p>
            </div>
          </div>
          <button
            onClick={resetAndClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-200">
            {error}
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleRequestCode} className="mt-5 space-y-4">
            <div>
              <label className="ledger-label">Account Email Address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="ledger-input pl-10"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="ledger-btn-yellow w-full"
            >
              {loading ? 'Sending Code...' : 'Send Recovery Code →'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleResetPassword} className="mt-5 space-y-4">
            {devCodeHint && (
              <div className="rounded-xl border border-cyan-400/35 bg-cyan-500/10 p-3 text-xs text-cyan-200">
                Local verification code:{' '}
                <span className="font-mono text-sm font-bold text-yellow-300">
                  {devCodeHint}
                </span>
              </div>
            )}

            <div>
              <label className="ledger-label">6-Digit Verification Code</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter 6-digit code"
                className="ledger-input font-mono"
              />
            </div>

            <div>
              <label className="ledger-label">New Password</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="ledger-input pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="ledger-label">Confirm New Password</label>
              <input
                type={showPwd ? 'text' : 'password'}
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                className="ledger-input"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="ledger-btn-ghost flex-1"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="ledger-btn-yellow flex-1"
              >
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <div className="mt-5 space-y-4 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
            <p className="text-sm text-slate-200">{successMsg}</p>
            <button onClick={resetAndClose} className="ledger-btn-yellow w-full">
              Return to Login
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
