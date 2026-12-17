import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LockKeyhole, Mail, Sparkles, ArrowRight, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { apiError } from '../api';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { usePageTitle } from '../hooks/usePageTitle';
import { saveOtpChallenge } from '../utils/otpSession';

export default function Login() {
  usePageTitle('Sign in');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const fillDemo = () => {
    setForm({ identifier: 'demo@pulsefit.app', password: 'Demo@1234' });
    setError('');
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.identifier.trim(), form.password);
      toast.success('Welcome back!');
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      const payload = err.response?.data;
      if (payload?.code === 'EMAIL_NOT_VERIFIED' && payload?.data?.requiresVerification) {
        const challenge = {
          ...payload.data,
          from: location.state?.from || '',
          notice: payload.message,
        };
        saveOtpChallenge(challenge);
        navigate('/verify-email', { state: challenge });
        return;
      }
      const message = apiError(err, 'Unable to sign in.');
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand">
          <Sparkles className="h-3 w-3" /> Welcome back
        </span>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Sign in to PulseFit</h1>
        <p className="mt-2 text-sm text-muted">Pick up exactly where you left off.</p>
      </div>

      <div className="mb-6 rounded-2xl border border-brand/25 bg-brand/[0.07] p-4">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand/15 text-brand">
            <Sparkles className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink">Just exploring?</p>
            <p className="mt-0.5 text-xs text-muted">The demo account is loaded with 30 days of realistic data.</p>
            <button type="button" onClick={fillDemo} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline">
              Use demo credentials <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Input
          label="Email or username"
          icon={Mail}
          type="text"
          autoComplete="username"
          placeholder="you@example.com"
          value={form.identifier}
          onChange={update('identifier')}
          required
        />

        <div className="relative">
          <Input
            label="Password"
            icon={LockKeyhole}
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="••••••••"
            value={form.password}
            onChange={update('password')}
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
        </div>

        <div className="-mt-1 flex justify-end">
          <Link to="/forgot-password" className="text-xs font-semibold text-brand hover:underline">
            Forgot password?
          </Link>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300" role="alert">
            {error}
          </div>
        )}

        <Button type="submit" size="lg" className="w-full" loading={loading} iconRight={ArrowRight}>
          {loading ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-muted">
        <span className="flex items-center gap-1"><Check className="h-3 w-3 text-brand" /> Secure httpOnly session</span>
        <span className="flex items-center gap-1"><Check className="h-3 w-3 text-brand" /> Email OTP verification</span>
        <span className="flex items-center gap-1"><Check className="h-3 w-3 text-brand" /> Rate-limited sign in</span>
      </div>

      <p className="mt-8 text-center text-sm text-muted">
        New to PulseFit?{' '}
        <Link to="/register" className="font-semibold text-brand hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
