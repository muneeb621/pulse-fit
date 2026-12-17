import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MailCheck,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Timer,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/endpoints';
import { apiError } from '../api';
import Button from '../components/ui/Button';
import OtpInput from '../components/ui/OtpInput';
import { usePageTitle } from '../hooks/usePageTitle';
import {
  clearOtpChallenge,
  formatCountdown,
  maskEmail,
  readOtpChallenge,
  saveOtpChallenge,
} from '../utils/otpSession';

export default function VerifyEmail() {
  usePageTitle('Verify email');
  const { verifyEmail } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const initial = useMemo(() => location.state || readOtpChallenge() || {}, [location.state]);
  const [email] = useState(initial.email || '');
  const [maskedEmail] = useState(initial.maskedEmail || maskEmail(initial.email));
  const [from] = useState(initial.from || '');
  const [expiresInSec] = useState(Number(initial.expiresInSec) || 600);
  const [devCode, setDevCode] = useState(initial.devCode || '');
  const [seconds, setSeconds] = useState(
    Number(initial.retryAfterSec ?? initial.cooldownSec ?? 60) || 0
  );
  const [notice] = useState(initial.notice || '');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!email) navigate('/register', { replace: true });
  }, [email, navigate]);

  useEffect(() => {
    if (seconds <= 0) return undefined;
    const timer = setTimeout(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;
    setError('');
    if (code.length !== 6) {
      setError('Enter all 6 digits from your email.');
      return;
    }
    setLoading(true);
    try {
      await verifyEmail(email, code);
      clearOtpChallenge();
      toast.success('Email verified — welcome to PulseFit!');
      navigate(from || '/dashboard', { replace: true });
    } catch (err) {
      const message = apiError(err, 'We couldn’t verify that code. Please try again.');
      setError(message);
      const data = err.response?.data;
      if (data?.retryAfterSec) setSeconds(data.retryAfterSec);
      if (data?.code === 'EMAIL_ALREADY_VERIFIED') {
        toast(message, { icon: 'ℹ️' });
        navigate('/login', { replace: true, state: { identifier: email } });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (seconds > 0 || resending) return;
    setError('');
    setResending(true);
    try {
      const { data } = await authApi.resendOtp({ email, purpose: 'verify_email' });
      const payload = data.data;
      setDevCode(payload.devCode || '');
      setSeconds(Number(payload.cooldownSec) || 60);
      setCode('');
      toast.success('If your account still needs verification, a fresh code is on its way.');
      saveOtpChallenge({
        email,
        maskedEmail: payload.maskedEmail || maskedEmail,
        cooldownSec: payload.cooldownSec,
        expiresInSec: payload.expiresInSec,
        devCode: payload.devCode,
        from,
      });
    } catch (err) {
      const data = err.response?.data;
      setError(apiError(err, 'We couldn’t resend the code right now. Please try again shortly.'));
      if (data?.retryAfterSec) setSeconds(data.retryAfterSec);
    } finally {
      setResending(false);
    }
  };

  const handleUseDevCode = () => {
    if (devCode) {
      setCode(devCode);
      setError('');
    }
  };

  return (
    <div>
      <div className="mb-7">
        <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand">
          <ShieldCheck className="h-3 w-3" /> Email verification
        </span>
        <div className="flex items-start gap-3.5">
          <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand">
            <MailCheck className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Check your inbox</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              We sent a 6-digit verification code to{' '}
              <span className="font-semibold text-ink">{maskedEmail || 'your email'}</span>. Enter it below to
              activate your account.
            </p>
          </div>
        </div>
      </div>

      {notice && (
        <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-brand/25 bg-brand/[0.07] px-4 py-3 text-xs leading-relaxed text-muted" role="status">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
          <span>{notice}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <div className="mb-3 flex items-center justify-between">
            <span className="label mb-0">6-digit code</span>
            <span className="inline-flex items-center gap-1 text-[11px] text-muted">
              <Timer className="h-3 w-3" /> Expires in {Math.max(1, Math.round(expiresInSec / 60))} min
            </span>
          </div>
          <OtpInput
            value={code}
            onChange={(next) => {
              setCode(next);
              if (error) setError('');
            }}
            disabled={loading}
            error={Boolean(error)}
            ariaLabel="Email verification code"
          />
          <p className="mt-3 text-center text-[11px] text-muted">
            Paste the code or type it digit by digit. Check spam if it hasn’t arrived.
          </p>
        </div>

        {devCode && (
          <div className="rounded-2xl border border-dashed border-amber-400/40 bg-amber-400/[0.06] px-4 py-3.5">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-300">
              <Sparkles className="h-3.5 w-3.5" /> Development mode
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Email delivery is off or failed in this local environment, so no email actually left the server.
              Use the code below for local testing.
            </p>
            <div className="mt-2.5 flex items-center justify-between gap-3">
              <code className="rounded-lg border border-amber-400/25 bg-black/20 px-3 py-1.5 font-mono text-base font-bold tracking-[0.3em] text-amber-200">
                {devCode}
              </code>
              <button
                type="button"
                onClick={handleUseDevCode}
                className="text-xs font-semibold text-amber-200 underline-offset-2 hover:underline"
              >
                Fill code
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300" role="alert">
            {error}
          </div>
        )}

        <Button type="submit" size="lg" className="w-full" loading={loading} iconRight={ArrowRight} disabled={code.length !== 6}>
          {loading ? 'Verifying…' : 'Verify email & continue'}
        </Button>
      </form>

      <div className="mt-6 rounded-2xl border border-line bg-elevated/60 px-4 py-3.5">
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

      <div className="mt-6 flex items-center justify-center gap-3 text-xs text-muted">
        <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-brand" /> Single-use code</span>
        <span className="h-3 w-px bg-line" aria-hidden="true" />
        <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-brand" /> 10-minute expiry</span>
        <span className="h-3 w-px bg-line" aria-hidden="true" />
        <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-brand" /> Attempt-limited</span>
      </div>

      <div className="mt-8 flex items-center justify-between text-sm">
        <Link to="/login" className="inline-flex items-center gap-1.5 font-semibold text-muted transition hover:text-ink">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
        </Link>
        <Link to="/register" className="font-semibold text-brand hover:underline">
          Use a different email
        </Link>
      </div>
    </div>
  );
}
