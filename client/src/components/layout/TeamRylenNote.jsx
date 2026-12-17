import { MessageCircle, Sparkles } from 'lucide-react';

/**
 * Static Team Rylen brand note for the authenticated sidebar and the mobile
 * "More" drawer. Pure presentation — no data fetching.
 *
 * - `compact` (default): slim card for the desktop sidebar so the full
 *   navigation stays reachable without scrolling on standard screens.
 * - `full`: richer card for the mobile drawer with the WhatsApp number.
 */
export default function TeamRylenNote({ variant = 'compact', onNavigate, className = '' }) {
  const waHref = 'https://wa.me/923170236726';
  const waLabel = 'Message Team Rylen on WhatsApp at +92 317 0236726';

  if (variant === 'full') {
    return (
      <div
        className={`relative overflow-hidden rounded-2xl border border-brand-600/30 bg-gradient-to-br from-brand/[0.16] via-elevated to-aqua/[0.10] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] dark:border-brand/25 ${className}`}
      >
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-brand/20 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-12 -left-8 h-24 w-24 rounded-full bg-aqua/15 blur-2xl"
          aria-hidden="true"
        />
        <div className="relative">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand/25 text-brand-700 ring-1 ring-brand-600/35 dark:bg-brand/15 dark:text-brand dark:ring-brand/30">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[8.5px] font-semibold uppercase leading-tight tracking-[0.18em] text-brand-700 dark:text-brand">
                A product by
              </p>
              <p className="font-display text-sm font-bold leading-tight tracking-tight text-ink">Team Rylen</p>
            </div>
            <span className="ml-auto shrink-0 rounded-full border border-brand-600/35 bg-brand/20 px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] text-brand-700 dark:border-brand/25 dark:bg-brand/10 dark:text-brand">
              In-house
            </span>
          </div>

          <p className="mt-2.5 text-[11.5px] leading-relaxed text-muted">
            Design, engineering, AI and support — crafted in-house by a four-person team led by Rylen.
          </p>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onNavigate}
            aria-label={waLabel}
            className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-line/80 bg-surface/60 px-2.5 py-1.5 text-[10.5px] font-medium text-muted transition hover:border-brand/35 hover:text-ink"
          >
            <span className="inline-flex items-center gap-1.5">
              <MessageCircle className="h-3.5 w-3.5 text-brand-700 dark:text-brand" aria-hidden="true" />
              WhatsApp Team Rylen
            </span>
            <span className="font-mono text-[10px] tracking-tight">+92 317 0236726</span>
          </a>
        </div>
      </div>
    );
  }

  return (
    <a
      href={waHref}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onNavigate}
      aria-label={`A product by Team Rylen — ${waLabel.charAt(0).toLowerCase()}${waLabel.slice(1)}`}
      className={`group relative flex items-center gap-2.5 overflow-hidden rounded-2xl border border-brand-600/30 bg-gradient-to-br from-brand/[0.16] via-elevated to-aqua/[0.10] px-2.5 py-2 transition hover:border-brand-600/55 hover:shadow-glow-sm dark:border-brand/25 dark:hover:border-brand/45 ${className}`}
    >
      <div
        className="pointer-events-none absolute -right-8 -top-8 h-20 w-20 rounded-full bg-brand/20 blur-2xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-10 -left-6 h-16 w-16 rounded-full bg-aqua/15 blur-2xl"
        aria-hidden="true"
      />
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand/25 text-brand-700 ring-1 ring-brand-600/35 transition group-hover:bg-brand/35 dark:bg-brand/15 dark:text-brand dark:ring-brand/30 dark:group-hover:bg-brand/20">
        <Sparkles className="h-4 w-4" aria-hidden="true" />
      </span>
      <span className="relative min-w-0 flex-1">
        <span className="flex items-center justify-between gap-1.5">
          <span className="truncate text-[8px] font-semibold uppercase tracking-[0.12em] text-brand-700 dark:text-brand">
            A product by Team Rylen
          </span>
          <MessageCircle
            className="h-3 w-3 shrink-0 text-brand-700/80 transition group-hover:text-brand-700 dark:text-brand/70 dark:group-hover:text-brand"
            aria-hidden="true"
          />
        </span>
        <span className="mt-1 block text-[10px] leading-[1.45] text-muted">
          In-house design, AI &amp; support by Rylen&rsquo;s four-person team.
        </span>
      </span>
    </a>
  );
}
