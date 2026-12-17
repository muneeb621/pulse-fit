import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, AtSign, Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { apiError, fieldErrors } from '../api';
import Button from '../components/ui/Button';
import { Checkbox, Input } from '../components/ui/Input';
import { usePageTitle } from '../hooks/usePageTitle';
import { saveOtpChallenge } from '../utils/otpSession';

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

export default function Register() {
  usePageTitle('Create account');
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});

  const update = (field) => (event) =>
    setForm((current) => ({
      ...current,
      [field]: event.target.type === 'checkbox' ? event.target.checked : event.target.value,
    }));

  const score = useMemo(() => passwordScore(form.password), [form.password]);
  const strength = STRENGTH[score];

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setErrors({});

    if (form.password !== form.confirmPassword) {
      setErrors({ confirmPassword: 'Passwords do not match.' });
      return;
    }
    if (!form.acceptTerms) {
      setError('Please accept the terms and privacy policy to continue.');
      return;
    }

    setLoading(true);
    try {
      const challenge = await register({
        name: form.name.trim(),
        username: form.username.trim().toLowerCase(),
        email: form.email.trim(),
        password: form.password,
        acceptTerms: true,
      });
      saveOtpChallenge(challenge);
      toast.success('Account created — enter the 6-digit code we emailed you.');
      navigate('/verify-email', { state: challenge });
    } catch (err) {
      const message = apiError(err, 'Unable to create your account.');
      setError(message);
      setErrors(fieldErrors(err));
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Create your account</h1>
        <p className="mt-2 text-sm text-muted">
          Two minutes now. A stronger year ahead. We’ll email you a 6-digit code to verify your address.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Full name"
            icon={UserRound}
            autoComplete="name"
            placeholder="Your name"
            value={form.name}
            onChange={update('name')}
            error={errors.name}
            required
          />
          <Input
            label="Username"
            icon={AtSign}
            autoComplete="username"
            placeholder="alexcarter"
            value={form.username}
            onChange={update('username')}
            error={errors.username}
            hint="Letters, numbers, dots and underscores."
            required
          />
        </div>

        <Input
          label="Email"
          icon={Mail}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={update('email')}
          error={errors.email}
          required
        />

        <div className="relative">
          <Input
            label="Password"
            icon={LockKeyhole}
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={form.password}
            onChange={update('password')}
            error={errors.password}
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
          {form.password && (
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
          label="Confirm password"
          icon={LockKeyhole}
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="Repeat your password"
          value={form.confirmPassword}
          onChange={update('confirmPassword')}
          error={errors.confirmPassword}
          required
        />

        <Checkbox
          label="I agree to the Terms of Service and Privacy Policy, and consent to my fitness data being stored so PulseFit can provide the service."
          checked={form.acceptTerms}
          onChange={update('acceptTerms')}
        />

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300" role="alert">
            {error}
          </div>
        )}

        <Button type="submit" size="lg" className="w-full" loading={loading} iconRight={ArrowRight}>
          {loading ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
