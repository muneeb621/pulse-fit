import clsx from 'clsx';
import { Link } from 'react-router-dom';

export default function StatCard({ icon: Icon, label, value, sub, accent = '#c8f751', progress, to, className }) {
  const Wrapper = to ? Link : 'div';
  return (
    <Wrapper
      {...(to ? { to } : {})}
      className={clsx('card card-pad group relative overflow-hidden', to && 'card-hover', className)}
    >
      <div
        className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full blur-2xl transition-opacity group-hover:opacity-80"
        style={{ backgroundColor: `${accent}22` }}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
          <p className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-[1.7rem]">{value}</p>
          {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
        </div>
        {Icon && (
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            style={{ backgroundColor: `${accent}1a`, color: accent }}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
        )}
      </div>
      {typeof progress === 'number' && (
        <div className="relative mt-4 h-1.5 overflow-hidden rounded-full bg-elevated">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${Math.max(0, Math.min(100, progress))}%`, backgroundColor: accent }}
          />
        </div>
      )}
    </Wrapper>
  );
}
