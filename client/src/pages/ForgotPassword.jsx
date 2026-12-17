import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Mail,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Timer,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/endpoints';
import { apiError, fieldErrors } from '../api';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import OtpInput from '../components/ui/OtpInput';
import { usePageTitle } from '../hooks/usePageTitle';
import {
  clearOtpChallenge,
  formatCountdown,
  maskEmail,
  readOtpChallenge,
  saveOtpChallenge,
} from '../utils/otpSession';

function passwordScore(password) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

const STRENGTH = [
  { label: 'Too short', color: '#f472b6', width: '15%' },
  { label: 'Weak', color: '#fb923c', width: '30%' },
  { label: 'Okay', color: '#facc15', width: '55%' },
  { label: 'Good', color: '#3de1b0', width: '78%' },
  { label: 'Strong', color: '#c8f751', width: '100%' },
];

export default function ForgotPassword() {
  usePageTitle('Reset password');
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const saved = useMemo(() => readOtpChallenge(), []);
  const resumable = saved?.purpose === 'reset_password' && saved?.email;

  const [step, setStep] = useState(resumable ? 'reset' : 'request');
  const [email, setEmail] = useState(resumable ? saved.email : '');
  const [maskedEmail, setMaskedEmail] = useState(resumable ? saved.maskedEmail || maskEmail(saved.email) : '');
  const [expiresInSec, setExpiresInSec] = useState(Number(resumable ? saved.expiresInSec : 0) || 600);
  const [devCode, setDevCode] = useState(resumable ? saved.devCode || '' : '');
  const [seconds, setSeconds] = useState(Number(resumable ? saved.retryAfterSec ?? saved.cooldownSec ?? 0 : 0) || 0);
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const score = useMemo(() => passwordScore(newPassword), [newPassword]);
  const strength = STRENGTH[score];

  useEffect(() => {
    if (step !== 'reset' || seconds <= 0) return undefined;
    const timer = setTimeout(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => clearTimeout(timer);
  }, [seconds, step]);

  const handleRequest = async (event) => {
    event.preventDefault();
    if (loading) return;
    setError('');
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      setErrors({ email: 'Enter your account email.' });
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      const { data } = await authApi.forgotPassword(trimmed);
      const payload = data.data || {};
      const delivery = {
        purpose: 'reset_password',
        email: trimmed,
        maskedEmail: payload.maskedEmail || maskEmail(trimmed),
        cooldownSec: Number(payload.cooldownSec) || 60,
        expiresInSec: Number(payload.expiresInSec) || 600,
        devCode: payload.devCode || '',
      };
      setEmail(trimmed);
      setMaskedEmail(delivery.maskedEmail);
      setExpiresInSec(delivery.expiresInSec);
      setDevCode(delivery.devCode);
      setSeconds(delivery.cooldownSec);
      setCode('');
      setNewPassword('');
      setConfirmPassword('');
      setError('');
      setErrors({});
      setStep('reset');
      saveOtpChallenge(delivery);
      toast.success(payload.message || 'If an account exists for that email, a reset code is on its way.');
    } catch (err) {
      const message = apiError(err, 'We couldn’t send a reset code right now. Please try again shortly.');
      setError(message);
      const data = err.response?.data;
      if (data?.retryAfterSec) setSeconds(data.retryAfterSec);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (event) => {
    event.preventDefault();
    if (loading) return;
    setError('');
    const nextErrors = {};
    if (code.length !== 6) nextErrors.code = 'Enter all 6 digits from your email.';
    if (!newPassword) nextErrors.newPassword = 'Choose a new password.';
    else if (newPassword.length < 8) nextErrors.newPassword = 'Use at least 8 characters.';
    else if (!/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      nextErrors.newPassword = 'Include at least one letter and one number.';
    }
    if (!confirmPassword) nextErrors.confirmPassword = 'Confirm your new password.';
    else if (newPassword !== confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.';
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setLoading(true);
    try {
      await resetPassword({ email, code, newPassword });
      clearOtpChallenge();
      toast.success('Password updated — you’re signed in.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const message = apiError(err, 'We couldn’t reset your password. Please try again.');
      setError(message);
      setErrors(fieldErrors(err));
      const data = err.response?.data;
      if (data?.retryAfterSec) setSeconds(data.retryAfterSec);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (seconds > 0 || resending) return;
    setError('');
    setResending(true);
    try {
      const { data } = await authApi.resendOtp({ email, purpose: 'reset_password' });
      const payload = data.data || {};
      setDevCode(payload.devCode || '');
      setSeconds(Number(payload.cooldownSec) || 60);
      setCode('');
      setErrors({});
      toast.success('If an account exists for that email, a fresh code is on its way.');
      saveOtpChallenge({
        purpose: 'reset_password',
        email,
        maskedEmail: payload.maskedEmail || maskedEmail,
        cooldownSec: payload.cooldownSec,
        expiresInSec: payload.expiresInSec || expiresInSec,
        devCode: payload.devCode || '',
      });
    } catch (err) {
      const data = err.response?.data;
      setError(apiError(err, 'We couldn’t resend the code right now. Please try again shortly.'));
      if (data?.retryAfterSec) setSeconds(data.retryAfterSec);
    } finally {
      setResending(false);
    }
  };

  const startOver = () => {
    setStep('request');
    setCode('');
    setNewPassword('');
    setConfirmPassword('');
    setDevCode('');
    setErrors({});
    setError('');
    clearOtpChallenge();
  };

  return (
    <div>
      {step === 'request' ? (
        <>
          <div className="mb-7">
            <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand">
              <ShieldCheck className="h-3 w-3" /> Account recovery
            </span>
            <div className="flex items-start gap-3.5">
              <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                <KeyRound className="h-5 w-5" />
              </span>
              <div>
                <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Forgot your password?</h1>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Enter the email on your PulseFit account and we’ll send you a 6-digit code to set a new password
                  securely.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleRequest} className="space-y-4" noValidate>
            <Input
              label="Account email"
              icon={Mail}
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              error={errors.email}
              required
            />

            {error && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300" role="alert">
                {error}
              </div>
            )}

            <Button type="submit" size="lg" className="w-full" loading={loading} iconRight={ArrowRight}>
              {loading ? 'Sending code…' : 'Send reset code'}
            </Button>
          </form>

          <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-line bg-elevated/60 px-4 py-3.5 text-[11px] leading-relaxed text-muted">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
            <span>
              For your privacy, PulseFit shows the same response whether or not an account exists for that email. Reset
              codes expire in 10 minutes and can only be used once.
            </span>
          </div>
        </>
      ) : (
        <>
          <div className="mb-6">
            <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand">
              <ShieldCheck className="h-3 w-3" /> Password reset
            </span>
            <div className="flex items-start gap-3.5">
              <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                <KeyRound className="h-5 w-5" />
              </span>
              <div>
                <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Choose a new password</h1>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Enter the 6-digit code sent to{' '}
                  <span className="font-semibold text-ink">{maskedEmail || maskEmail(email)}</span> and pick a new
                  password.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleReset} className="space-y-4" noValidate>
            <div>
              <div className="mb-2.5 flex items-center justify-between">
                <span className="label mb-0">6-digit reset code</span>
                <span className="inline-flex items-center gap-1 text-[11px] text-muted">
                  <Timer className="h-3 w-3" /> Expires in {Math.max(1, Math.round(expiresInSec / 60))} min
                </span>
              </div>
              <OtpInput
                value={code}
                onChange={(next) => {
                  setCode(next);
                  if (errors.code) setErrors((current) => ({ ...current, code: undefined }));
                }}
                disabled={loading}
                error={Boolean(errors.code)}
                ariaLabel="Password reset code"
              />
              {errors.code && (
                <p className="mt-1.5 text-center text-xs font-medium text-rose-400" role="alert">
                  {errors.code}
                </p>
              )}
            </div>

            {devCode && (
              <div className="rounded-2xl border border-dashed border-amber-400/40 bg-amber-400/[0.06] px-4 py-3.5">
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-300">
                  <Sparkles className="h-3.5 w-3.5" /> Development mode
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  SMTP isn’t configured, so no email actually left the server. Use this code for local testing.
                </p>
                <div className="mt-2.5 flex items-center justify-between gap-3">
                  <code className="rounded-lg border border-amber-400/25 bg-black/20 px-3 py-1.5 font-mono text-base font-bold tracking-[0.3em] text-amber-200">
                    {devCode}
                  </code>
                  <button
                    type="button"
                    onClick={() => {
                      setCode(devCode);
                      setErrors((current) => ({ ...current, code: undefined }));
                    }}
                    className="text-xs font-semibold text-amber-200 underline-offset-2 hover:underline"
                  >
                    Fill code
                  </button>
                </div>
              </div>
            )}

            <div className="relative">
              <Input
                label="New password"
                icon={LockKeyhole}
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                error={errors.newPassword}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-[38px] text-muted transition hover:text-ink"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
              {newPassword && (
                <div className="mt-2">
                  <div className="h-1 overflow-hidden rounded-full bg-elevated">
                    <div className="h-full rounded-full transition-all duration-300" style={{ width: strength.width, backgroundColor: strength.color }} />
                  </div>
                  <p className="mt-1 text-[11px] text-muted">
                    Password strength: <span style={{ color: strength.color }}>{strength.label}</span>
                  </p>
                </div>
              )}
            </div>

            <Input
              label="Confirm new password"
              icon={LockKeyhole}
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Repeat your new password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              error={errors.confirmPassword}
              required
            />

            {error && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300" role="alert">
                {error}
              </div>
            )}

            <Button type="submit" size="lg" className="w-full" loading={loading} iconRight={ArrowRight} disabled={code.length !== 6}>
              {loading ? 'Updating password…' : 'Reset password & sign in'}
            </Button>
          </form>

          <div className="mt-5 rounded-2xl border border-line bg-elevated/60 px-4 py-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-ink">Didn’t get the code?</p>
                <p className="mt-0.5 text-[11px] text-muted">
                  {seconds > 0 ? `You can request another in ${formatCountdown(seconds)}.` : 'You can request a fresh code now.'}
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                icon={RefreshCw}
                loading={resending}
                disabled={seconds > 0 || resending}
                onClick={handleResend}
              >
                {resending ? 'Sending…' : 'Resend code'}
              </Button>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-center gap-3 text-xs text-muted">
            <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-brand" /> Single-use code</span>
            <span className="h-3 w-px bg-line" aria-hidden="true" />
            <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-brand" /> 10-minute expiry</span>
            <span className="h-3 w-px bg-line" aria-hidden="true" />
            <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-brand" /> Attempt-limited</span>
          </div>

          <div className="mt-6 flex items-center justify-between text-sm">
            <button type="button" onClick={startOver} className="font-semibold text-muted transition hover:text-ink">
              Use a different email
            </button>
            <Link to="/login" className="font-semibold text-brand hover:underline">
              Back to sign in
            </Link>
          </div>
        </>
      )}

      {step === 'request' && (
        <p className="mt-8 flex items-center justify-center gap-1.5 text-center text-sm text-muted">
          <Link to="/login" className="inline-flex items-center gap-1.5 font-semibold text-brand hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
          </Link>
          <span className="text-line">·</span>
          <Link to="/register" className="font-medium text-muted hover:text-ink hover:underline">
            Create account
          </Link>
        </p>
      )}
    </div>
  );
}
