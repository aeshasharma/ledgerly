import React, { useCallback, useEffect, useState } from 'react';
import {
  Zap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Phone,
  ArrowRight,
  Sparkles,
  X,
  ShieldCheck,
  TrendingUp,
  PieChart,
  Sun,
  Moon,
  Wallet,
} from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useSound } from '../../context/SoundContext';
import { useTheme } from '../../context/ThemeContext';
import CaptchaBox from './CaptchaBox';
import ForgotPasswordModal from './ForgotPasswordModal';

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
      />
      <path
        fill="#34A853"
        d="M3.5 7.4l3.2 2.3C7.6 7.9 9.6 6.4 12 6.4c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 8.3 2.4 5.1 4.5 3.5 7.4z"
      />
      <path
        fill="#FBBC05"
        d="M12 21.6c2.6 0 4.9-.9 6.5-2.4l-3-2.5c-.8.6-1.9 1-3.5 1-3.9 0-5.2-2.5-5.5-3.8l-3.2 2.5c1.6 3.1 4.9 5.2 8.7 5.2z"
      />
      <path
        fill="#4285F4"
        d="M21.2 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.5c-.3 1.2-1 2.2-2 2.9l3 2.5c1.8-1.6 2.7-4 2.7-7.7z"
      />
    </svg>
  );
}

export default function AuthPage() {
  const { login, register, devGoogleSignIn, authConfig } = useAuth();
  const { play } = useSound();
  const { theme, toggleTheme } = useTheme();

  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'signup'
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [googleModalOpen, setGoogleModalOpen] = useState(false);

  // Login form
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup form
  const [fullName, setFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Google local dev profile form
  const [googleName, setGoogleName] = useState('Alex Mercer');
  const [googleEmail, setGoogleEmail] = useState('alex.mercer@gmail.com');

  // CAPTCHA state
  const [captcha, setCaptcha] = useState({ question: '3 + 2', token: '' });
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captchaLoading, setCaptchaLoading] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [googleError, setGoogleError] = useState('');

  const fetchCaptcha = useCallback(async () => {
    setCaptchaLoading(true);
    try {
      const data = await apiRequest('/api/auth/captcha');
      setCaptcha({ question: data.question, token: data.token });
      setCaptchaAnswer('');
    } catch {
      // Keep fallback message if offline
    } finally {
      setCaptchaLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCaptcha();
  }, [fetchCaptcha, activeTab]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthState = params.get('google_oauth');
    if (oauthState && oauthState !== 'success') {
      if (oauthState === 'unconfigured') {
        setGoogleModalOpen(true);
      } else {
        setError(`Google Sign-In could not be completed (${oauthState}).`);
      }
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({
        email: loginEmail,
        password: loginPassword,
        captchaToken: captcha.token,
        captchaAnswer,
      });
      play('success');
    } catch (err) {
      play('alert');
      setError(err.message);
      fetchCaptcha();
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (signupPassword !== confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await register({
        fullName,
        email: signupEmail,
        phone,
        password: signupPassword,
        confirmPassword,
        captchaToken: captcha.token,
        captchaAnswer,
      });
      play('success');
    } catch (err) {
      play('alert');
      setError(err.message);
      fetchCaptcha();
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleClick = () => {
    play('click');
    setGoogleError('');
    if (authConfig.googleConfigured) {
      window.location.href = '/api/auth/google';
      return;
    }
    setGoogleModalOpen(true);
  };

  const handleDevGoogleSubmit = async (e) => {
    e.preventDefault();
    setGoogleError('');
    setSubmitting(true);
    try {
      await devGoogleSignIn({ fullName: googleName, email: googleEmail });
      play('success');
      setGoogleModalOpen(false);
    } catch (err) {
      play('alert');
      setGoogleError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ledger-bg ledger-grid-pattern relative flex min-h-screen flex-col justify-center overflow-hidden px-4 py-8 sm:px-6 lg:px-10">
      {/* Ambient glows */}
      <div className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-emerald-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-indigo-500/15 blur-3xl" />

      {/* Top right theme switcher */}
      <div className="relative z-10 mx-auto mb-6 flex w-full max-w-6xl items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-400 text-slate-950 shadow-neon">
            <Zap className="h-5 w-5 fill-slate-950" />
          </div>
          <span className="font-display text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            <span className="text-emerald-500 dark:text-emerald-400">LEDGER</span>LY
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            play('click');
            toggleTheme();
          }}
          className="ledger-btn-ghost px-3.5 py-2 text-xs"
          aria-label="Toggle color theme"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="h-4 w-4 text-amber-400" />
              <span>Light Mode</span>
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 text-indigo-600" />
              <span>Dark Mode</span>
            </>
          )}
        </button>
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-12">
        {/* Left Showcase Column */}
        <div className="hidden space-y-7 lg:col-span-6 lg:block">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Next-Gen Personal Wealth OS</span>
          </div>

          <div className="space-y-4">
            <h1 className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 xl:text-5xl dark:text-white">
              Master your cash flow with{' '}
              <span className="bg-gradient-to-r from-emerald-500 to-teal-400 bg-clip-text text-transparent">
                clarity & precision.
              </span>
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-slate-600 dark:text-slate-400">
              Monitor multi-currency accounts, track real-time spending velocity,
              automate monthly budgets, and reach your savings milestones from one
              unified command center.
            </p>
          </div>

          {/* Live Aesthetic Preview Card */}
          <div className="ledger-panel relative overflow-hidden p-6">
            <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-emerald-500/15 blur-2xl" />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  Net Liquidity Snapshot
                </p>
                <p className="mt-1 font-display text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                  $48,920.50
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-xs font-bold text-emerald-600 dark:text-emerald-300">
                <TrendingUp className="h-3.5 w-3.5" />
                +14.8%
              </span>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-white/[0.06] dark:bg-white/[0.03]">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <Wallet className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Accounts</span>
                </div>
                <p className="mt-1 font-mono text-sm font-bold text-slate-900 dark:text-white">
                  4 Linked
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-white/[0.06] dark:bg-white/[0.03]">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <PieChart className="h-3.5 w-3.5 text-indigo-500" />
                  <span>Savings Rate</span>
                </div>
                <p className="mt-1 font-mono text-sm font-bold text-slate-900 dark:text-white">
                  36.4%
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-white/[0.06] dark:bg-white/[0.03]">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <ShieldCheck className="h-3.5 w-3.5 text-amber-500" />
                  <span>Vault</span>
                </div>
                <p className="mt-1 font-mono text-sm font-bold text-slate-900 dark:text-white">
                  Isolated
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white/60 px-3 py-1.5 dark:border-white/10 dark:bg-white/[0.03]">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              JWT & HttpOnly Cookie Security
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white/60 px-3 py-1.5 dark:border-white/10 dark:bg-white/[0.03]">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              USD • INR • EUR • GBP Live Rates
            </span>
          </div>
        </div>

        {/* Right Auth Panel */}
        <div className="mx-auto w-full max-w-md lg:col-span-6">
          <div className="mb-5 text-center lg:hidden">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Welcome to{' '}
              <span className="text-emerald-500 dark:text-emerald-400">LEDGERLY</span>
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Take Control of Your Money. Track Smarter. Save Better.
            </p>
          </div>

          <div className="ledger-panel p-6 sm:p-8">
            <div className="mb-5">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                {activeTab === 'login' ? 'Sign in to your vault' : 'Create your account'}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {activeTab === 'login'
                  ? 'Access your personal finance command center.'
                  : 'Start tracking accounts, budgets, and goals in seconds.'}
              </p>
            </div>

            {/* Tabs: LOGIN | SIGN UP */}
            <div className="mb-6 grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-slate-100/90 p-1 dark:border-white/10 dark:bg-[#090d16]">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('login');
                  setError('');
                }}
                className={`rounded-lg py-2 font-display text-xs font-bold tracking-wider transition-all ${
                  activeTab === 'login'
                    ? 'bg-white text-slate-950 shadow-sm dark:bg-emerald-500 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                LOGIN
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('signup');
                  setError('');
                }}
                className={`rounded-lg py-2 font-display text-xs font-bold tracking-wider transition-all ${
                  activeTab === 'signup'
                    ? 'bg-white text-slate-950 shadow-sm dark:bg-emerald-500 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                SIGN UP
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-200">
                {error}
              </div>
            )}

            {activeTab === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="ledger-label">Email Address</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="name@domain.com"
                      className="ledger-input pl-10"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setForgotOpen(true)}
                      className="text-xs font-semibold text-emerald-600 transition hover:text-emerald-500 hover:underline dark:text-emerald-400"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="ledger-input pl-10 pr-11"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-2.5 rounded-md p-0.5 text-slate-400 transition hover:text-emerald-500"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <CaptchaBox
                  question={captcha.question}
                  answer={captchaAnswer}
                  onAnswerChange={setCaptchaAnswer}
                  onRefresh={fetchCaptcha}
                  loading={captchaLoading}
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="ledger-btn-yellow w-full py-3 text-sm font-bold uppercase tracking-wider"
                >
                  <span>{submitting ? 'Signing In...' : 'Sign In to Ledgerly'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <div className="relative my-4 flex items-center justify-center">
                  <div className="h-px w-full bg-slate-200 dark:bg-white/10" />
                  <span className="bg-white px-3 text-[11px] font-bold tracking-widest text-slate-400 dark:bg-[#11151f]">
                    OR
                  </span>
                  <div className="h-px w-full bg-slate-200 dark:bg-white/10" />
                </div>

                <button
                  type="button"
                  onClick={handleGoogleClick}
                  className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-bold tracking-wider text-slate-800 shadow-sm transition hover:border-emerald-500/50 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:border-emerald-400/50 dark:hover:bg-white/[0.08]"
                >
                  <GoogleIcon />
                  <span>CONTINUE WITH GOOGLE</span>
                </button>

                <p className="pt-2 text-center text-xs text-slate-500 dark:text-slate-400">
                  Don&apos;t have an account yet?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('signup');
                      setError('');
                    }}
                    className="font-bold text-emerald-600 hover:underline dark:text-emerald-400"
                  >
                    Create Account
                  </button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleSignupSubmit} className="space-y-3.5">
                <div>
                  <label className="ledger-label">Full Name</label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="John Carter"
                      className="ledger-input pl-10"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="ledger-label">Email Address</label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="email"
                        required
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                        placeholder="you@domain.com"
                        className="ledger-input pl-10"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="ledger-label">Phone Number</label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1 555 234 5678"
                        className="ledger-input pl-10"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="ledger-label">Password</label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="ledger-input pl-10 pr-11"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-emerald-500"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="ledger-label">Confirm Password</label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="ledger-input pl-10 pr-11"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((v) => !v)}
                      aria-label={
                        showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                      }
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-emerald-500"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <CaptchaBox
                  question={captcha.question}
                  answer={captchaAnswer}
                  onAnswerChange={setCaptchaAnswer}
                  onRefresh={fetchCaptcha}
                  loading={captchaLoading}
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="ledger-btn-yellow w-full py-3 text-sm font-bold uppercase tracking-wider"
                >
                  <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <div className="relative my-3 flex items-center justify-center">
                  <div className="h-px w-full bg-slate-200 dark:bg-white/10" />
                  <span className="bg-white px-3 text-[11px] font-bold tracking-widest text-slate-400 dark:bg-[#11151f]">
                    OR
                  </span>
                  <div className="h-px w-full bg-slate-200 dark:bg-white/10" />
                </div>

                <button
                  type="button"
                  onClick={handleGoogleClick}
                  className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-bold tracking-wider text-slate-800 shadow-sm transition hover:border-emerald-500/50 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:border-emerald-400/50 dark:hover:bg-white/[0.08]"
                >
                  <GoogleIcon />
                  <span>SIGN UP WITH GOOGLE</span>
                </button>

                <p className="pt-1 text-center text-xs text-slate-500 dark:text-slate-400">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('login');
                      setError('');
                    }}
                    className="font-bold text-emerald-600 hover:underline dark:text-emerald-400"
                  >
                    Sign In
                  </button>
                </p>
              </form>
            )}
          </div>
        </div>
      </div>

      <ForgotPasswordModal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
      />

      {/* Google OAuth Modal when client credentials aren't configured yet */}
      {googleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="ledger-panel animate-fadeInUp w-full max-w-md p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-white/5">
                  <GoogleIcon />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Google Sign-In
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Connect with Google OAuth 2.0
                  </p>
                </div>
              </div>
              <button
                onClick={() => setGoogleModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 dark:border-white/10 dark:bg-[#0b0f18] dark:text-slate-300">
              <p className="font-semibold text-emerald-600 dark:text-emerald-400">
                OAuth Configuration Status:
              </p>
              <p className="mt-1 leading-relaxed text-slate-500 dark:text-slate-400">
                Add <code className="font-mono text-amber-600 dark:text-amber-300">GOOGLE_CLIENT_ID</code> and{' '}
                <code className="font-mono text-amber-600 dark:text-amber-300">GOOGLE_CLIENT_SECRET</code> in{' '}
                <code className="font-mono text-emerald-600 dark:text-emerald-300">server/.env</code> to enable live
                Google Cloud OAuth redirects.
              </p>
            </div>

            {authConfig.devGoogleSimulator && (
              <form onSubmit={handleDevGoogleSubmit} className="mt-4 space-y-3">
                {googleError && (
                  <div className="rounded-xl border border-rose-500/45 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-200">
                    {googleError}
                  </div>
                )}
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Local Dev Google Profile Sign-In</span>
                </div>
                <div>
                  <label className="ledger-label">Google Account Name</label>
                  <input
                    type="text"
                    required
                    value={googleName}
                    onChange={(e) => setGoogleName(e.target.value)}
                    className="ledger-input"
                  />
                </div>
                <div>
                  <label className="ledger-label">Google Email</label>
                  <input
                    type="email"
                    required
                    value={googleEmail}
                    onChange={(e) => setGoogleEmail(e.target.value)}
                    className="ledger-input"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="ledger-btn-yellow w-full"
                >
                  {submitting ? 'Connecting...' : 'Continue with Google Profile →'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
