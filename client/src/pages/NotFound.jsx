import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, LayoutDashboard } from 'lucide-react';
import Logo from '../components/Logo';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { usePageTitle } from '../hooks/usePageTitle';

export default function NotFound() {
  usePageTitle('Page not found');
  const { user } = useAuth();

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div className="absolute inset-0 bg-hero-glow" aria-hidden="true" />
      <div className="relative">
        <Logo size="lg" />
        <p className="mt-12 font-display text-[6rem] font-bold leading-none tracking-tight text-gradient sm:text-[9rem]">404</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-ink">This rep doesn’t exist.</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted">
          The page you are looking for may have been moved, deleted, or never existed. Let’s get you back on track.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button as={Link} to={user ? '/dashboard' : '/'} icon={user ? LayoutDashboard : ArrowLeft}>
            {user ? 'Back to dashboard' : 'Back home'}
          </Button>
          <Button as={Link} to="/community" variant="secondary" icon={Compass}>
            Explore community
          </Button>
        </div>
      </div>
    </div>
  );
}
