import { Link } from 'react-router-dom';
import clsx from 'clsx';

export default function Logo({ to = '/', size = 'md', showText = true, className }) {
  const sizes = {
    sm: 'h-8 w-8 rounded-lg',
    md: 'h-9 w-9 rounded-xl',
    lg: 'h-11 w-11 rounded-2xl',
  };
  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-xl',
  };

  const content = (
    <span className={clsx('inline-flex items-center gap-2.5', className)}>
      <span
        className={clsx(
          'relative flex items-center justify-center border border-brand/25 bg-[#0b0f0c] shadow-glow-sm',
          sizes[size]
        )}
      >
        <svg viewBox="0 0 64 64" className="h-[70%] w-[70%]" aria-hidden="true">
          <defs>
            <linearGradient id="pulsefit-logo" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#c8f751" />
              <stop offset="1" stopColor="#3de1b0" />
            </linearGradient>
          </defs>
          <path
            d="M12 36h9l4-12 7 22 5-16 4 6h11"
            fill="none"
            stroke="url(#pulsefit-logo)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {showText && (
        <span className={clsx('font-display font-bold tracking-tight text-ink', textSizes[size])}>
          Pulse<span className="text-gradient">Fit</span>
        </span>
      )}
    </span>
  );

  if (!to) return content;
  return (
    <Link to={to} aria-label="PulseFit home" className="inline-flex">
      {content}
    </Link>
  );
}
