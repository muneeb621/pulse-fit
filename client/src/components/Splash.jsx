export default function Splash() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-canvas" role="status" aria-label="Loading PulseFit">
      <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-brand/25 bg-[#0b0f0c]">
        <span className="absolute inset-0 animate-ping rounded-2xl border border-brand/20" />
        <svg viewBox="0 0 64 64" className="h-9 w-9" aria-hidden="true">
          <defs>
            <linearGradient id="splash-logo" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#c8f751" />
              <stop offset="1" stopColor="#3de1b0" />
            </linearGradient>
          </defs>
          <path
            d="M12 36h9l4-12 7 22 5-16 4 6h11"
            fill="none"
            stroke="url(#splash-logo)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="text-center">
        <p className="font-display text-lg font-bold text-ink">
          Pulse<span className="text-gradient">Fit</span>
        </p>
        <p className="mt-1 text-xs text-muted">Syncing your training…</p>
        <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted/70">A product by Team Rylen</p>
      </div>
    </div>
  );
}
