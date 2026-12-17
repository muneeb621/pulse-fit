import { Link } from 'react-router-dom';

/**
 * Stylish "Rylen" text wordmark used in the authenticated sidebar header and
 * the mobile top bar in place of the PulseFit logo.
 */
export default function RylenWordmark({ to = '/dashboard', size = 'md', className = '' }) {
  const sizes = {
    sm: 'text-[22px]',
    md: 'text-[27px]',
  };

  return (
    <Link
      to={to}
      aria-label="Rylen — PulseFit dashboard"
      className={`group inline-flex select-none items-center gap-1 ${className}`}
    >
      <span className={`relative inline-block font-display font-extrabold leading-none tracking-[-0.055em] ${sizes[size]}`}>
        <span className="bg-gradient-to-br from-brand-700 via-brand-600 to-aqua-700 bg-clip-text text-transparent dark:from-brand dark:via-[#e6ff9a] dark:to-aqua">
          Rylen
        </span>
        <span
          className="absolute -bottom-1 left-0 h-[2px] w-full rounded-full bg-gradient-to-r from-brand via-aqua to-transparent opacity-90 transition-all duration-300 group-hover:from-brand group-hover:via-brand group-hover:to-aqua"
          aria-hidden="true"
        />
      </span>
      <span
        className="mb-[7px] h-1.5 w-1.5 shrink-0 self-end rounded-full bg-gradient-to-br from-brand to-aqua shadow-glow-sm"
        aria-hidden="true"
      />
    </Link>
  );
}
